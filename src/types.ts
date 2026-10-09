export interface DemoMeta {
  id: string;
  file: string;
  title: string;
  version: string | null;
  debug: boolean;
  simplify: boolean;
  rendered: boolean;
  visible: boolean;
  description: string;
}

export interface ComponentMeta {
  title: string;
  subtitle: string;
  description: string;
  cover: string;
}

export interface ComponentManifest {
  name: string;
  group: string;
  meta: ComponentMeta;
  docUrl: string;
  stats: {
    demosTotal: number;
    demosVisible: number;
    demosDebug: number;
    files: number;
  };
  demos: DemoMeta[];
  files: Record<string, string>;
}

export interface RegistryComponent {
  name: string;
  group: string;
  batch: number;
  version: string;
  title: string;
  subtitle: string;
  description: string;
  cover: string;
  docUrl: string;
  demosTotal: number;
  demosVisible: number;
}

export interface Registry {
  source: {
    repo: string;
    docBase: string;
    commit: string;
    syncedAt: string;
    license: string;
  };
  stats: {
    components: number;
    demosTotal: number;
    demosVisible: number;
    files: number;
  };
  components: RegistryComponent[];
}
