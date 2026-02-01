import apiClient from './client';
import { handleApiError } from './helpers';

export interface IdentityResponse {
  hash: string;
}

export interface UserRegistrationData {
  firstName: string;
  lastName: string;
  nationalId: string;
  email: string;
}

export const IdentityService = {
  /**
   * Registers a new user and returns the Root Identity Hash
   */
  registerIdentity: async (
    userData: UserRegistrationData,
  ): Promise<IdentityResponse> => {
    try {
      const response = await apiClient.post<IdentityResponse>(
        '/users',
        userData,
      );

      return {
        hash: response.data.hash,
      };
    } catch (error: any) {
      throw handleApiError(error);
    }
  },
};
