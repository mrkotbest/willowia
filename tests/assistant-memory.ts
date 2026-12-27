import type { OAuthClientMetadata, OAuthClientProvider, OAuthDiscoveryState, StoredOAuthClientInformation, StoredOAuthTokens } from '@modelcontextprotocol/client';

// What an assistant remembers on the way through a login: whom it asked, as whom, and what it was given.
export class AssistantMemory implements OAuthClientProvider {
  private client?: StoredOAuthClientInformation;

  private discovery?: OAuthDiscoveryState;

  private permission?: StoredOAuthTokens;

  private verifier: string = '';

  public login: string = '';

  public readonly redirectUrl: string;

  public readonly clientMetadata: OAuthClientMetadata;

  // ChatGPT and Claude introduce themselves by such an address too, instead of registering.
  public readonly clientMetadataUrl: string = 'https://assistant.test/client.json';

  constructor(redirectUrl: string) {
    this.redirectUrl = redirectUrl;
    this.clientMetadata = { client_name: 'Assistant', redirect_uris: [redirectUrl], token_endpoint_auth_method: 'none' };
  }

  clientInformation(): StoredOAuthClientInformation | undefined {
    return this.client;
  }

  saveClientInformation(client: StoredOAuthClientInformation): void {
    this.client = client;
  }

  discoveryState(): OAuthDiscoveryState | undefined {
    return this.discovery;
  }

  saveDiscoveryState(discovery: OAuthDiscoveryState): void {
    this.discovery = discovery;
  }

  tokens(): StoredOAuthTokens | undefined {
    return this.permission;
  }

  saveTokens(permission: StoredOAuthTokens): void {
    this.permission = permission;
  }

  codeVerifier(): string {
    return this.verifier;
  }

  saveCodeVerifier(verifier: string): void {
    this.verifier = verifier;
  }

  redirectToAuthorization(login: URL): void {
    this.login = login.href;
  }
}
