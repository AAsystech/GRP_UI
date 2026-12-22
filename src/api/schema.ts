/* eslint-disable */
/* tslint:disable */
// @ts-nocheck
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

/** ApplicationAccess */
export interface ApplicationAccess {
  /** Permissions */
  permissions: string[];
  /** Roles */
  roles: string[];
}

/** AreaOption */
export interface AreaOption {
  /** Country Id */
  country_id: number;
  /** Id */
  id: number;
  /** Kind */
  kind: string;
  /** Label */
  label: string;
  /** Parent Id */
  parent_id: number | null;
}

/** AttachmentRequest */
export interface AttachmentRequest {
  /**
   * Content Base64
   * @minLength 8
   * @maxLength 13400000
   */
  content_base64: string;
  /** Content Type */
  content_type: "image/jpeg" | "image/png" | "application/pdf";
  /**
   * File Name
   * @minLength 1
   * @maxLength 255
   */
  file_name: string;
}

/** AttachmentStoredResponse */
export interface AttachmentStoredResponse {
  /** Attachment Id */
  attachment_id: number;
  /** Status */
  status: "stored";
}

/** ChallengeResponse */
export interface ChallengeResponse {
  /**
   * Challenge Id
   * @format uuid
   */
  challenge_id: string;
}

/** CountryOption */
export interface CountryOption {
  /** Code */
  code: string;
  /** Id */
  id: number;
  /** Label */
  label: string;
}

/** EmailVerifyRequest */
export interface EmailVerifyRequest {
  /**
   * Challenge Id
   * @format uuid
   */
  challenge_id: string;
  /**
   * Otp
   * @minLength 4
   * @maxLength 9
   */
  otp: string;
}

/** GrievanceAttachmentUpload */
export interface GrievanceAttachmentUpload {
  /**
   * Content Base64
   * @minLength 8
   * @maxLength 13400000
   */
  content_base64: string;
  /** Content Type */
  content_type: "image/jpeg" | "image/png" | "application/pdf";
  /**
   * File Name
   * @minLength 1
   * @maxLength 255
   */
  file_name: string;
}

/** GrievanceRecord */
export interface GrievanceRecord {
  /** Area Label */
  area_label: string | null;
  /**
   * Created At
   * @format date-time
   */
  created_at: string;
  /** Current Status */
  current_status: string;
  /** Department Name */
  department_name?: string | null;
  /** Description */
  description: string | null;
  /** Incident Area Id */
  incident_area_id: number | null;
  /** Language Code */
  language_code: string;
  /** Officer Designation */
  officer_designation?: string | null;
  /** Officer Name */
  officer_name?: string | null;
  /** Officer Public Email */
  officer_public_email?: string | null;
  /** Priority */
  priority?: string | null;
  /** Processing Status */
  processing_status?: string | null;
  /** Routing Reason */
  routing_reason?: string | null;
  /** Routing State */
  routing_state?: string | null;
  /** Status History */
  status_history?: Record<string, any>[];
  /** Summary */
  summary?: string | null;
  /** Ticket Id */
  ticket_id: number;
  /** Ticket Number */
  ticket_number: string;
  /** Title */
  title: string | null;
}

/** GrievanceSubmissionResponse */
export interface GrievanceSubmissionResponse {
  /** Attachment Stored */
  attachment_stored: boolean;
  /** Created */
  created: boolean;
  /** Routing State */
  routing_state: string | null;
  /** Status */
  status: string | null;
  /** Ticket Id */
  ticket_id: number;
  /** Ticket Number */
  ticket_number: string;
}

/** GrievanceSubmitRequest */
export interface GrievanceSubmitRequest {
  /** Audio Base64 */
  audio_base64?: string | null;
  /** Ai Draft Id */
  ai_draft_id?: string | null;
  attachment?: GrievanceAttachmentUpload | null;
  /** Audio Format */
  audio_format?: "webm" | "m4a" | "mp4" | "wav" | "mp3" | null;
  /** Confirmed Summary */
  confirmed_summary?: string | null;
  /** Description */
  description?: string | null;
  /**
   * Idempotency Key
   * @format uuid
   */
  idempotency_key: string;
  /** Incident Area Id */
  incident_area_id?: number | null;
  /**
   * Input Mode
   * @default "TEXT"
   */
  input_mode?: "TEXT" | "VOICE";
  /** Language */
  language: "en" | "te";
  /** Location Source */
  location_source?:
    | "CITIZEN_TEXT_CONFIRMATION"
    | "CITIZEN_SELECTED"
    | "UNRESOLVED"
    | null;
  /** Source Channel */
  source_channel: "WEB" | "MOBILE";
  /** Title */
  title?: string | null;
}

/** HTTPValidationError */
export interface HTTPValidationError {
  /** Detail */
  detail?: ValidationError[];
}

/** LanguageUpdate */
export interface LanguageUpdate {
  /** Language */
  language: "en" | "te";
}

/** LocationSearchResult */
export interface LocationSearchResult {
  /** Area Id */
  area_id: number;
  /** Area Kind */
  area_kind: string;
  /** Country Id */
  country_id: number;
  /** Label */
  label: string;
  /** Official Code */
  official_code: string | null;
  /** Parent Area Id */
  parent_area_id: number | null;
  /** Parent Path */
  parent_path: string;
}

/** LoginChallengeRequest */
export interface LoginChallengeRequest {
  /**
   * Contact
   * @minLength 3
   * @maxLength 320
   */
  contact: string;
}

/** LoginChallengeResponse */
export interface LoginChallengeResponse {
  /** Challenge Id */
  challenge_id?: string | null;
  /** Landing */
  landing?: "officer" | null;
  /** Status */
  status?: "authenticated" | null;
}

/** LoginResponse */
export interface LoginResponse {
  /** Landing */
  landing: "citizen" | "officer" | "administrator";
  /** Status */
  status: "authenticated";
}

/** LoginVerifyRequest */
export interface LoginVerifyRequest {
  /**
   * Challenge Id
   * @format uuid
   */
  challenge_id: string;
  /**
   * Contact
   * @minLength 3
   * @maxLength 320
   */
  contact: string;
  /**
   * Otp
   * @minLength 4
   * @maxLength 9
   */
  otp: string;
}

/** ProfileUpdate */
export interface ProfileUpdate {
  /**
   * Address Line1
   * @minLength 1
   * @maxLength 255
   */
  address_line1: string;
  /** Address Line2 */
  address_line2?: string | null;
  /**
   * First Name
   * @minLength 1
   * @maxLength 100
   */
  first_name: string;
  /** Language */
  language: "en" | "te";
  /**
   * Last Name
   * @minLength 1
   * @maxLength 100
   */
  last_name: string;
  /**
   * Postal Code
   * @minLength 1
   * @maxLength 20
   */
  postal_code: string;
}

/** RegistrationRequest */
export interface RegistrationRequest {
  /**
   * Address Line1
   * @minLength 1
   * @maxLength 255
   */
  address_line1: string;
  /** Address Line2 */
  address_line2?: string | null;
  /** City Area Id */
  city_area_id?: number | null;
  /**
   * Country Id
   * @exclusiveMin 0
   */
  country_id: number;
  /**
   * District Area Id
   * @exclusiveMin 0
   */
  district_area_id: number;
  /** Email */
  email?: string | null;
  /**
   * First Name
   * @minLength 1
   * @maxLength 100
   */
  first_name: string;
  /**
   * Language
   * @default "en"
   */
  language?: "en" | "te";
  /**
   * Last Name
   * @minLength 1
   * @maxLength 100
   */
  last_name: string;
  /**
   * Local Body Area Id
   * @exclusiveMin 0
   */
  local_body_area_id: number;
  /** Mobile */
  mobile: string;
  /**
   * Postal Code
   * @minLength 1
   * @maxLength 20
   */
  postal_code: string;
  /**
   * State Area Id
   * @exclusiveMin 0
   */
  state_area_id: number;
  /**
   * Sub District Area Id
   * @exclusiveMin 0
   */
  sub_district_area_id: number;
}

/** RegistrationResponse */
export interface RegistrationResponse {
  /** Next Step */
  next_step: "sign_in";
  /** Status */
  status: "registered";
}

/** RegistrationVerifyRequest */
export interface RegistrationVerifyRequest {
  /**
   * Challenge Id
   * @format uuid
   */
  challenge_id: string;
  /**
   * Otp
   * @minLength 4
   * @maxLength 9
   */
  otp: string;
  profile: RegistrationRequest;
}

/** StaffDashboard */
export interface StaffDashboard {
  /** Availability Status */
  availability_status: "AVAILABLE" | "UNAVAILABLE" | "UNKNOWN" | null;
  /** Department Names */
  department_names: string[];
  /** Designation */
  designation: string;
  /** First Name */
  first_name: string | null;
  /** Last Name */
  last_name: string | null;
  /** Permissions */
  permissions: string[];
  /** Preferred Language */
  preferred_language: "en" | "te" | null;
  /** Roles */
  roles: string[];
  /** Work Queue */
  work_queue: StaffQueueItem[];
}

/** StaffQueueItem */
export interface StaffQueueItem {
  /**
   * Created At
   * @format date-time
   */
  created_at: string;
  /** Current Status */
  current_status: string;
  /** Priority */
  priority: string | null;
  /** Ticket Id */
  ticket_id: number;
  /** Ticket Number */
  ticket_number: string;
  /** Title */
  title: string | null;
}

/** ValidationError */
export interface ValidationError {
  /** Context */
  ctx?: object;
  /** Input */
  input?: any;
  /** Location */
  loc: (string | number)[];
  /** Message */
  msg: string;
  /** Error Type */
  type: string;
}

export namespace Api {
  /**
   * No description
   * @tags geography
   * @name SearchIncidentLocationsApiV1GeographySearchGet
   * @summary Search Incident Locations
   * @request GET:/api/v1/geography/search
   */
  export namespace SearchIncidentLocationsApiV1GeographySearchGet {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Language
       * @default "en"
       */
      language?: "en" | "te";
      /**
       * Query
       * @minLength 2
       * @maxLength 160
       */
      query: string;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = LocationSearchResult[];
  }

  /**
   * No description
   * @tags geography
   * @name ListCountriesApiV1GeographyCountriesGet
   * @summary List Countries
   * @request GET:/api/v1/geography/countries
   */
  export namespace ListCountriesApiV1GeographyCountriesGet {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = CountryOption[];
  }

  /**
   * No description
   * @tags geography
   * @name ListAreasApiV1GeographyAreasGet
   * @summary List Areas
   * @request GET:/api/v1/geography/areas
   */
  export namespace ListAreasApiV1GeographyAreasGet {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Country Id
       * @exclusiveMin 0
       */
      country_id: number;
      /**
       * Language
       * @default "en"
       */
      language?: "en" | "te";
      /** Parent Id */
      parent_id?: number | null;
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = AreaOption[];
  }

  /**
   * No description
   * @tags identity
   * @name RegistrationChallengeApiV1IdentityRegistrationChallengesPost
   * @summary Registration Challenge
   * @request POST:/api/v1/identity/registration/challenges
   */
  export namespace RegistrationChallengeApiV1IdentityRegistrationChallengesPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = RegistrationRequest;
    export type RequestHeaders = {};
    export type ResponseBody = ChallengeResponse;
  }

  /**
   * No description
   * @tags identity
   * @name RegistrationVerifyApiV1IdentityRegistrationVerifyPost
   * @summary Registration Verify
   * @request POST:/api/v1/identity/registration/verify
   */
  export namespace RegistrationVerifyApiV1IdentityRegistrationVerifyPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = RegistrationVerifyRequest;
    export type RequestHeaders = {};
    export type ResponseBody = RegistrationResponse;
  }

  /**
   * No description
   * @tags identity
   * @name LoginChallengeApiV1IdentityLoginChallengesPost
   * @summary Login Challenge
   * @request POST:/api/v1/identity/login/challenges
   */
  export namespace LoginChallengeApiV1IdentityLoginChallengesPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = LoginChallengeRequest;
    export type RequestHeaders = {};
    export type ResponseBody = LoginChallengeResponse;
  }

  /**
   * No description
   * @tags identity
   * @name LoginVerifyApiV1IdentityLoginVerifyPost
   * @summary Login Verify
   * @request POST:/api/v1/identity/login/verify
   */
  export namespace LoginVerifyApiV1IdentityLoginVerifyPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = LoginVerifyRequest;
    export type RequestHeaders = {};
    export type ResponseBody = LoginResponse;
  }

  /**
   * No description
   * @tags identity
   * @name EmailChallengeApiV1IdentityEmailChallengesPost
   * @summary Email Challenge
   * @request POST:/api/v1/identity/email/challenges
   */
  export namespace EmailChallengeApiV1IdentityEmailChallengesPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = ChallengeResponse;
  }

  /**
   * No description
   * @tags identity
   * @name EmailVerifyApiV1IdentityEmailVerifyPost
   * @summary Email Verify
   * @request POST:/api/v1/identity/email/verify
   */
  export namespace EmailVerifyApiV1IdentityEmailVerifyPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = EmailVerifyRequest;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags identity
   * @name IdentityLogoutApiV1IdentityLogoutPost
   * @summary Identity Logout
   * @request POST:/api/v1/identity/logout
   */
  export namespace IdentityLogoutApiV1IdentityLogoutPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags identity
   * @name IdentityProfileApiV1IdentityMeGet
   * @summary Identity Profile
   * @request GET:/api/v1/identity/me
   */
  export namespace IdentityProfileApiV1IdentityMeGet {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags identity
   * @name IdentityUpdateProfileApiV1IdentityMePost
   * @summary Identity Update Profile
   * @request POST:/api/v1/identity/me
   */
  export namespace IdentityUpdateProfileApiV1IdentityMePost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = ProfileUpdate;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags identity
   * @name IdentityAccessApiV1IdentityAccessGet
   * @summary Identity Access
   * @request GET:/api/v1/identity/access
   */
  export namespace IdentityAccessApiV1IdentityAccessGet {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = ApplicationAccess;
  }

  /**
   * No description
   * @tags identity
   * @name IdentityUpdateLanguageApiV1IdentityLanguagePost
   * @summary Identity Update Language
   * @request POST:/api/v1/identity/language
   */
  export namespace IdentityUpdateLanguageApiV1IdentityLanguagePost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = LanguageUpdate;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags staff
   * @name StaffDashboardApiV1StaffDashboardGet
   * @summary Staff Dashboard
   * @request GET:/api/v1/staff/dashboard
   */
  export namespace StaffDashboardApiV1StaffDashboardGet {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = StaffDashboard;
  }

  /**
   * No description
   * @tags staff
   * @name StaffCaseDetailApiV1StaffCasesTicketIdGet
   * @summary Staff Case Detail
   * @request GET:/api/v1/staff/cases/{ticket_id}
   */
  export namespace StaffCaseDetailApiV1StaffCasesTicketIdGet {
    export type RequestParams = {
      /** Ticket Id */
      ticketId: number;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags grievances
   * @name SubmitGrievanceApiV1GrievancesPost
   * @summary Submit Grievance
   * @request POST:/api/v1/grievances
   */
  export namespace SubmitGrievanceApiV1GrievancesPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = GrievanceSubmitRequest;
    export type RequestHeaders = {};
    export type ResponseBody = GrievanceSubmissionResponse;
  }

  /**
   * No description
   * @tags grievances
   * @name ListCitizenGrievancesApiV1GrievancesGet
   * @summary List Citizen Grievances
   * @request GET:/api/v1/grievances
   */
  export namespace ListCitizenGrievancesApiV1GrievancesGet {
    export type RequestParams = {};
    export type RequestQuery = {
      /**
       * Language
       * @default "en"
       */
      language?: "en" | "te";
    };
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GrievanceRecord[];
  }

  /**
   * No description
   * @tags grievances
   * @name CitizenGrievanceDetailApiV1GrievancesTicketIdGet
   * @summary Citizen Grievance Detail
   * @request GET:/api/v1/grievances/{ticket_id}
   */
  export namespace CitizenGrievanceDetailApiV1GrievancesTicketIdGet {
    export type RequestParams = {
      /** Ticket Id */
      ticketId: number;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = GrievanceRecord;
  }

  /**
   * No description
   * @tags grievances
   * @name AddGrievanceAttachmentApiV1GrievancesTicketIdAttachmentsPost
   * @summary Add Grievance Attachment
   * @request POST:/api/v1/grievances/{ticket_id}/attachments
   */
  export namespace AddGrievanceAttachmentApiV1GrievancesTicketIdAttachmentsPost {
    export type RequestParams = {
      /** Ticket Id */
      ticketId: number;
    };
    export type RequestQuery = {};
    export type RequestBody = AttachmentRequest;
    export type RequestHeaders = {};
    export type ResponseBody = AttachmentStoredResponse;
  }

  /**
   * No description
   * @tags grievances
   * @name GetGrievanceAttachmentApiV1GrievancesTicketIdAttachmentsAttachmentIdGet
   * @summary Get Grievance Attachment
   * @request GET:/api/v1/grievances/{ticket_id}/attachments/{attachment_id}
   */
  export namespace GetGrievanceAttachmentApiV1GrievancesTicketIdAttachmentsAttachmentIdGet {
    export type RequestParams = {
      /** Attachment Id */
      attachmentId: number;
      /** Ticket Id */
      ticketId: number;
    };
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = Blob;
  }
}

export namespace Health {
  /**
   * No description
   * @tags health
   * @name LiveHealthLiveGet
   * @summary Live
   * @request GET:/health/live
   */
  export namespace LiveHealthLiveGet {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags health
   * @name ReadyHealthReadyGet
   * @summary Ready
   * @request GET:/health/ready
   */
  export namespace ReadyHealthReadyGet {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags health
   * @name GrievanceWorkerHealthHealthWorkersGet
   * @summary Grievance Worker Health
   * @request GET:/health/workers
   */
  export namespace GrievanceWorkerHealthHealthWorkersGet {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }
}
