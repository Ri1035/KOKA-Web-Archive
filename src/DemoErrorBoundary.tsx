import React from 'react';

interface State {
  error: Error | null;
}

/**
 * 隔离单个 demo 的运行时错误：某个官方演示渲染抛错时，
 * 只在该卡片内展示错误，不让整页 React 树卸载（白屏）。
 */
export class DemoErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    // 保留控制台原始错误堆栈，便于排查
    console.error('[demo render error]', error);
  }

  render() {
    const { error } = this.state;
    if (error) {
      return (
        <div className="demo-error" role="alert">
          该演示运行时出错：
          <code className="inline-code">{error.message}</code>
        </div>
      );
    }
    return this.props.children;
  }
}
