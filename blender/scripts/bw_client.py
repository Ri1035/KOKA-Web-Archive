# -*- coding: utf-8 -*-
"""blenderwright 协议客户端（无第三方依赖，只用标准库）。

blenderwright 的 MCP 客户端 Python 环境在本机已损坏，这里直接按
add-on 的 server.py / auth.py 协议（protocol 2）实现：
  1) 读 %APPDATA%\\blenderwright\\token
  2) 挑战-应答握手，派生会话密钥
  3) 每条命令带 seq + HMAC，响应逐条校验

用法：
  python bw_client.py <tool> '<json args>'
  python bw_client.py --list
"""
import hashlib
import hmac
import json
import os
import secrets
import socket
import struct
import sys

PROTOCOL_VERSION = 2
DEFAULT_PORT = 9876


def token_path(port=DEFAULT_PORT):
    override = os.environ.get("BLENDERWRIGHT_TOKEN_FILE")
    if override:
        return override
    base = os.environ.get("APPDATA") or os.path.join(os.path.expanduser("~"), "AppData",
                                                      "Roaming")
    name = "token" if port == DEFAULT_PORT else f"token-{int(port)}"
    return os.path.join(base, "blenderwright", name)


def proof(token, role, first_nonce, second_nonce):
    msg = f"blenderwright-{role}|{first_nonce}|{second_nonce}".encode("utf-8")
    return hmac.new(token.encode("utf-8"), msg, hashlib.sha256).hexdigest()


def session_key(token, client_nonce, server_nonce):
    msg = f"blenderwright-session|{client_nonce}|{server_nonce}".encode("utf-8")
    return hmac.new(token.encode("utf-8"), msg, hashlib.sha256).digest()


def message_mac(key, direction, seq, body):
    canonical = json.dumps(body, sort_keys=True, separators=(",", ":"))
    msg = f"{direction}|{seq}|".encode("utf-8") + canonical.encode("utf-8")
    return hmac.new(key, msg, hashlib.sha256).hexdigest()


class Client:
    def __init__(self, port=DEFAULT_PORT, timeout=120.0):
        self.port = port
        with open(token_path(port), "r", encoding="utf-8") as f:
            self.token = f.read().strip()
        self.sock = socket.create_connection(("127.0.0.1", port), timeout=timeout)
        self.sock.settimeout(timeout)
        self.seq = 1
        self._handshake()

    # ---- 帧读写 ----
    def _send(self, obj):
        data = json.dumps(obj).encode("utf-8")
        self.sock.sendall(struct.pack(">I", len(data)))
        self.sock.sendall(data)

    def _recv_exactly(self, n):
        chunks = []
        remaining = n
        while remaining > 0:
            chunk = self.sock.recv(min(remaining, 65536))
            if not chunk:
                raise ConnectionError("Blender 关闭了连接")
            chunks.append(chunk)
            remaining -= len(chunk)
        return b"".join(chunks)

    def _recv(self):
        header = self._recv_exactly(4)
        length = struct.unpack(">I", header)[0]
        return json.loads(self._recv_exactly(length).decode("utf-8"))

    # ---- 握手 ----
    def _handshake(self):
        client_nonce = secrets.token_hex(32)
        self._send({"hello": {"protocol": PROTOCOL_VERSION, "nonce": client_nonce}})
        hello = self._recv()
        if hello.get("status") != "hello":
            raise RuntimeError(f"握手失败: {hello}")
        server_nonce = hello["nonce"]
        self._send({"auth": proof(self.token, "client", server_nonce, client_nonce)})
        ready = self._recv()
        if ready.get("status") != "ready":
            raise RuntimeError(f"认证失败: {ready}")
        self.key = session_key(self.token, client_nonce, server_nonce)

    # ---- 调用 ----
    def call(self, command, params=None):
        body = {"command": command, "params": params or {}}
        seq = self.seq
        self._send({"command": command, "params": params or {}, "seq": seq,
                    "mac": message_mac(self.key, "request", seq, body)})
        resp = self._recv()
        expect = message_mac(self.key, "response", seq,
                             {k: v for k, v in resp.items() if k not in ("seq", "mac")})
        if resp.get("seq") != seq or not hmac.compare_digest(resp.get("mac", ""), expect):
            raise RuntimeError("响应签名校验失败")
        self.seq += 1
        return resp

    def close(self):
        try:
            self.sock.close()
        except OSError:
            pass


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        return
    if sys.argv[1] == "--list":
        command, params = "list_tools", {}
    else:
        command = sys.argv[1]
        params = json.loads(sys.argv[2]) if len(sys.argv) > 2 else {}
    c = Client()
    try:
        resp = c.call(command, params)
    finally:
        c.close()
    print(json.dumps(resp, ensure_ascii=False, indent=2)[:20000])


if __name__ == "__main__":
    main()
