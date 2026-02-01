import apiClient from './client';
import { jwtDecode } from 'jwt-decode';
import { handleApiError } from './helpers';

export interface CredentialIssueResponse {
  jti: string;
  sub: string;
  type: string;
  iss: string;
  iat: number;
  exp?: number;
}

export interface CredentialIssueUniversityDiploma extends CredentialIssueResponse {
  degree: string;
  university: string;
  gpa: string;
  major: string;
}

export interface CredentialStatusResponse {
  status: 'VALID' | 'REVOKED';
  verifiedAt: string;
  iss: string;
  exp?: number;
}

export const CredentialsService = {
  /**
   * Requests a signed Verifiable Credential (JWT)
   */
  issueCredential: async (
    type: string,
    hash: string,
  ): Promise<CredentialIssueResponse | CredentialIssueUniversityDiploma> => {
    try {
      const response = await apiClient.post<string>(
        '/credentials/issue',
        null,
        {
          params: {
            type,
            rootIdentityHash: hash,
          },
          responseType: 'text',
        },
      );
      const initialResponse = jwtDecode<CredentialIssueResponse>(response.data);
      if (initialResponse.type === 'UNIVERSITY_DIPLOMA') {
        return jwtDecode<CredentialIssueUniversityDiploma>(response.data);
      }
      return initialResponse;
    } catch (error: any) {
      throw handleApiError(error);
    }
  },

  /**
   * Checks the real-time status of a credential via its JTI (ID)
   */
  checkStatus: async (
    credentialId: string,
  ): Promise<CredentialStatusResponse> => {
    try {
      const response = await apiClient.get<string>(
        `/credentials/${credentialId}/status`,
      );
      return jwtDecode<CredentialStatusResponse>(response.data);
    } catch (error: any) {
      throw handleApiError(error);
    }
  },

  /**
   * Invalidates a credential on the backend
   */
  revokeCredential: async (
    credentialId: string,
    reason: string,
  ): Promise<any> => {
    try {
      const response = await apiClient.post(
        `/credentials/${credentialId}/revoke`,
        null,
        { params: { reason } },
      );
      return response.data;
    } catch (error: any) {
      throw handleApiError(error);
    }
  },
};
