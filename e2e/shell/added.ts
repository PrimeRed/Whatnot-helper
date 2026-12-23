// What later modules add to the manifest, on top of the table in
// docs/modules/shell.md, Behaviour. A module writes its own line here,
// in the slice that needs the new thing, once the owner has decided it.

export type Added = {
  /** The module that needs it. */
  readonly by: string;
  /** The owner's decision, as `D14`. */
  readonly decision: string;
  readonly adds:
    | {
        /** One more entry on this list of the manifest's. */
        readonly to: 'permissions' | 'optional_permissions' | 'host_permissions' | 'optional_host_permissions';
        readonly entry: string;
      }
    /** One more address after `connect-src` in the policy. */
    | { readonly farSide: string }
    /** A field that is this module's alone. */
    | { readonly field: string; readonly value: unknown };
};

export const added: readonly Added[] = [];
