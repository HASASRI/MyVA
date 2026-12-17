import { LiveJobDrive } from '../types';

export interface LiveJobsResponse {
  success: boolean;
  jobs: LiveJobDrive[];
  updatedAt: string;
  sources: string[];
  cached?: boolean;
  stale?: boolean;
  error?: string;
}

export async function fetchLiveJobDrives(forceRefresh = false): Promise<LiveJobsResponse> {
  const url = forceRefresh ? '/api/jobs/live?refresh=true' : '/api/jobs/live';
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch live job drives (${response.status})`);
  }
  const data = (await response.json()) as LiveJobsResponse;
  if (!data.success || !Array.isArray(data.jobs)) {
    throw new Error(data.error || 'Unable to load live job drives');
  }
  return data;
}
