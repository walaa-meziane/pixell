import CryptoJS from 'crypto-js';

export interface BlockData {
  patientId: string;
  symptoms: string;
  diagnosis: string;
  triageLevel: string;
  timestamp: string;
  doctorId: string;
}

export function calculateHash(data: BlockData, previousHash: string): string {
  const content = JSON.stringify(data) + previousHash;
  return CryptoJS.SHA256(content).toString();
}

/**
 * Simulates verifying a chain of records
 * In a real blockchain, this would involve consensus and network verification.
 */
export function verifyRecordIntegrity(currentRecord: any, previousRecord: any | null): boolean {
  if (!previousRecord) {
    // Genesis record validation (no previous hash needed or special handling)
    return true;
  }
  
  const expectedHash = calculateHash(
    {
      patientId: currentRecord.patientId,
      symptoms: currentRecord.symptoms,
      diagnosis: currentRecord.diagnosis,
      triageLevel: currentRecord.triageLevel,
      timestamp: currentRecord.timestamp,
      doctorId: currentRecord.doctorId
    },
    previousRecord.blockchainHash
  );

  return currentRecord.blockchainHash === expectedHash;
}
