import { useEffect, useState } from 'react';
import HomePage from './pages/HomePage';
import ComponentPage from './pages/ComponentPage';

/** 极简 hash 路由：#/ 首页，#/components/<name> 组件详情页（静态托管免刷新配置） */
function useHashRoute(): string {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const onChange = () => setHash(window.location.hash);
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return hash;
}

export default function App() {
  const hash = useHashRoute();
  const match = hash.match(/^#\/components\/([\w-]+)/);
  if (match) return <ComponentPage name={match[1]} />;
  return <HomePage />;
}
