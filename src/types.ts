export interface DemoMeta {
  id: string;
  file: string;
  title: string;
  version: string | null;
  debug: boolean;
  simplify: boolean;
  rendered: boolean;
  description: string;
}

export interface Manifest {
  source: {
    repo: string;
    docUrl: string;
    path: string;
    commit: string;
    syncedAt: string;
    license: string;
  };
  stats: {
    demosTotal: number;
    demosRendered: number;
    demosDebug: number;
    files: number;
  };
  demos: DemoMeta[];
  files: Record<string, string>;
}
