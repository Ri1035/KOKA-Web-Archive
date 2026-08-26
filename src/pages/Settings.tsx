import { useState } from 'react'
import { api, auth } from '../lib/api'

export default function Settings() {
  const [authEnabled, setAuthEnabled] = useState(auth.isAuthEnabled())
  const user = auth.getUser()

  const toggleAuth = async (on: boolean) => {
    try {
      // 同步到后端（免登录模式下后端放行该接口）
      await api.setAuthSetting(on)
      auth.setAuthEnabled(on)
      if (!on) {
        // 停用账号功能：清除登录态，恢复无需登录使用
        auth.clear()
      }
      setAuthEnabled(on)
      // 刷新页面使前后端状态彻底一致
      setTimeout(() => window.location.reload(), 300)
    } catch {
      alert('切换失败，请稍后重试')
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-2xl">
      <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-1">系统设置</h2>
      <p className="text-gray-500 text-sm mb-6">账号功能开关与系统偏好</p>

      {/* 账号登录功能开关 */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="font-semibold text-gray-800">🔐 账号登录功能</h3>
            <p className="text-sm text-gray-500 mt-1">
              {authEnabled
                ? '已启用：未登录自动跳转登录页，配货员只读 / 管理员完整权限'
                : '已停用：直接进入系统，无需登录（恢复 v0.9 的使用方式）'}
            </p>
          </div>
          {/* 开关 */}
          <button
            onClick={() => toggleAuth(!authEnabled)}
            className={`relative w-12 h-7 rounded-full transition-colors flex-shrink-0 ${
              authEnabled ? 'bg-blue-600' : 'bg-gray-300'
            }`}
            title={authEnabled ? '点击停用' : '点击启用'}
          >
            <span
              className={`absolute top-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform ${
                authEnabled ? 'translate-x-[22px]' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
        <div className={`mt-4 rounded-lg p-3 text-xs ${authEnabled ? 'bg-blue-50 text-blue-700' : 'bg-gray-50 text-gray-500'}`}>
          {authEnabled ? (
            <p>
              当前账号：{user ? `${user.displayName}（${user.role === 'admin' ? '管理员' : '配货员'}）` : '未登录'}
              <br />
              默认账号：管理员 admin / admin123 · 配货员 picker / picker123
            </p>
          ) : (
            <p>
              停用后所有用户均以管理员权限使用全部功能（含编辑、拖拽、导入导出）。
              <br />
              想恢复账号体系时，回到本页重新打开开关即可。
            </p>
          )}
        </div>
      </div>

      {/* 其他预留设置位 */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-semibold text-gray-800 mb-2">其他</h3>
        <p className="text-sm text-gray-400">更多设置项将在后续迭代开放</p>
      </div>
    </div>
  )
}
