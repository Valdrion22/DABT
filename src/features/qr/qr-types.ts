export type CredentialType = 
  | 'student_identity'
  | 'health_card'
  | 'permission_card'
  | 'temporary_pass'
  | 'staff_card';

export type QrCredentialStatus = 'active' | 'revoked' | 'lost' | 'expired' | 'suspended';

export interface QrPayloadData {
  version: 'v1';
  credentialType: CredentialType;
  publicToken: string;
  signature: string;
}

export type ScanContext =
  | 'attendance'
  | 'student_status'
  | 'health_card'
  | 'permission_check'
  | 'gate_entry'
  | 'admin_verify';

export interface QrCredential {
  id: string;
  school_id: string;
  student_id?: number;
  staff_id?: string;
  credential_type: CredentialType;
  public_token: string;
  signature: string;
  qr_payload: string;
  status: QrCredentialStatus;
  issued_by?: string;
  issued_at: string;
  expires_at?: string;
  revoked_at?: string;
  revoked_by?: string;
  revoke_reason?: string;
  last_printed_at?: string;
  print_count: number;
  metadata: any;
  created_at: string;
  updated_at: string;
}
