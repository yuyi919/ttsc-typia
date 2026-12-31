export interface PrebuiltMetadata {
  version: string;
  tag: string;
  typescript: string;
  typia: string;
  ttsc: string;
}

export declare const metadata: PrebuiltMetadata | null;
export declare function resolveBinaryPath(): string;
