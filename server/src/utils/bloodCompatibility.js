/**
 * Blood Group Compatibility Matrix (Red Blood Cell / Whole Blood)
 */

const VALID_BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

// Mapping of Donor Blood Group -> Array of Compatible Recipient Blood Groups
const DONOR_TO_RECIPIENTS = {
  'O-': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
  'O+': ['O+', 'A+', 'B+', 'AB+'],
  'A-': ['A-', 'A+', 'AB-', 'AB+'],
  'A+': ['A+', 'AB+'],
  'B-': ['B-', 'B+', 'AB-', 'AB+'],
  'B+': ['B+', 'AB+'],
  'AB-': ['AB-', 'AB+'],
  'AB+': ['AB+']
};

// Mapping of Recipient Blood Group -> Array of Compatible Donor Blood Groups
const RECIPIENT_TO_DONORS = {
  'O-': ['O-'],
  'O+': ['O-', 'O+'],
  'A-': ['O-', 'A-'],
  'A+': ['O-', 'O+', 'A-', 'A+'],
  'B-': ['O-', 'B-'],
  'B+': ['O-', 'O+', 'B-', 'B+'],
  'AB-': ['O-', 'A-', 'B-', 'AB-'],
  'AB+': ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+']
};

/**
 * Check if a donor blood group is compatible with a recipient blood group
 * @param {string} donorGroup 
 * @param {string} recipientGroup 
 * @returns {boolean}
 */
const isCompatible = (donorGroup, recipientGroup) => {
  if (!VALID_BLOOD_GROUPS.includes(donorGroup) || !VALID_BLOOD_GROUPS.includes(recipientGroup)) {
    return false;
  }
  return DONOR_TO_RECIPIENTS[donorGroup]?.includes(recipientGroup) || false;
};

/**
 * Get all donor blood groups that can donate to the specified recipient
 * @param {string} recipientGroup 
 * @returns {string[]}
 */
const getCompatibleDonors = (recipientGroup) => {
  return RECIPIENT_TO_DONORS[recipientGroup] || [];
};

/**
 * Get all recipient blood groups that can receive from the specified donor
 * @param {string} donorGroup 
 * @returns {string[]}
 */
const getCompatibleRecipients = (donorGroup) => {
  return DONOR_TO_RECIPIENTS[donorGroup] || [];
};

module.exports = {
  VALID_BLOOD_GROUPS,
  DONOR_TO_RECIPIENTS,
  RECIPIENT_TO_DONORS,
  isCompatible,
  getCompatibleDonors,
  getCompatibleRecipients
};
