/**
 * Type definitions for translation keys.
 * This ensures type safety when using translation keys.
 */
export type Translations = {
  common: {
    loading: string;
    error: string;
    retry: string;
    cancel: string;
    save: string;
    delete: string;
    edit: string;
    done: string;
    back: string;
    next: string;
    submit: string;
    confirm: string;
    close: string;
    yes: string;
    no: string;
  };
  auth: {
    login: string;
    register: string;
    logout: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone: string;
    welcomeBack: string;
    createAccount: string;
    forgotPassword: string;
    alreadyHaveAccount: string;
    dontHaveAccount: string;
  };
  home: {
    welcome: string;
    greeting: string;
    needBlood: string;
    findDonors: string;
    myRequests: string;
    activity: string;
    profile: string;
    availableStatus: string;
    notAvailableStatus: string;
  };
  donors: {
    title: string;
    searchNear: string;
    bloodGroup: string;
    verifiedOnly: string;
    availableOnly: string;
    searchRadius: string;
    clearFilters: string;
    noDonorsFound: string;
    foundDonors: string;
  };
  requests: {
    title: string;
    myRequests: string;
    createRequest: string;
    requestDetails: string;
    urgent: string;
    active: string;
    fulfilled: string;
    cancelled: string;
    expired: string;
    units: string;
    hospital: string;
    location: string;
    requiredBy: string;
    responses: string;
  };
  profile: {
    title: string;
    editProfile: string;
    viewProfile: string;
    availability: string;
    available: string;
    notAvailable: string;
    bloodGroup: string;
    donations: string;
    lastDonation: string;
    memberSince: string;
    verified: string;
    unverified: string;
    settings: string;
  };
  activity: {
    title: string;
    dashboard: string;
    recentActivity: string;
    noActivity: string;
  };
};
