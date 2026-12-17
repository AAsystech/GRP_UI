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

/** AIIntakeRequest */
export interface AIIntakeRequest {
  /**
   * Clarification History
   * @maxItems 5
   */
  clarification_history?: ClarificationExchange[];
  /**
   * External Ai Consent
   * @default false
   */
  external_ai_consent?: boolean;
  /** Language */
  language: "en" | "te";
  /**
   * Text
   * @minLength 1
   * @maxLength 10000
   */
  text: string;
}

/** AIIntakeResponse */
export interface AIIntakeResponse {
  /** Clarification Question */
  clarification_question: string | null;
  /**
   * Confirmed Facts
   * @maxItems 12
   */
  confirmed_facts?: string[];
  /**
   * Draft Id
   * @format uuid
   */
  draft_id: string;
  /** Issue Category Id */
  issue_category_id?: number | null;
  /** Language */
  language: "en" | "te" | "unknown";
  /**
   * Location Candidate Ids
   * @maxItems 5
   */
  location_candidate_ids?: number[];
  /**
   * Location Matches
   * @maxItems 50
   */
  location_matches?: LocationSearchResult[];
  /** Location Query */
  location_query?: string | null;
  /** Priority Recommendation */
  priority_recommendation?: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | null;
  /**
   * Related Ticket Ids
   * @maxItems 5
   */
  related_ticket_ids?: number[];
  /**
   * Subject
   * @minLength 1
   * @maxLength 200
   */
  subject: string;
  /**
   * Summary
   * @minLength 1
   * @maxLength 1000
   */
  summary: string;
  /**
   * Transcript
   * @maxLength 10000
   */
  transcript: string;
  /** Uncertainty */
  uncertainty: string | null;
}

/** AISpeechRequest */
export interface AISpeechRequest {
  /**
   * External Ai Consent
   * @default false
   */
  external_ai_consent?: boolean;
  /** Language */
  language: "en" | "te";
  /**
   * Text
   * @minLength 1
   * @maxLength 1000
   */
  text: string;
}

/** AIVoiceIntakeRequest */
export interface AIVoiceIntakeRequest {
  /**
   * Audio Base64
   * @minLength 8
   * @maxLength 13400000
   */
  audio_base64: string;
  /** Audio Format */
  audio_format: "webm" | "m4a" | "mp4" | "wav" | "mp3";
  /**
   * External Ai Consent
   * @default false
   */
  external_ai_consent?: boolean;
  /** Language */
  language: "en" | "te";
}

/** AdminStaffOption */
export interface AdminStaffOption {
  /** Label */
  label: string;
  /** Option Id */
  option_id: number;
  /** Option Type */
  option_type: "DEPARTMENT" | "DESIGNATION";
}

/** AdminStaffOptions */
export interface AdminStaffOptions {
  /** Departments */
  departments: AdminStaffOption[];
  /** Designations */
  designations: AdminStaffOption[];
}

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

/** CitizenMessage */
export interface CitizenMessage {
  /** Comment Text */
  comment_text: string;
  /**
   * Created At
   * @format date-time
   */
  created_at: string;
  /** Ticket Id */
  ticket_id: number;
  /** Ticket Number */
  ticket_number: string;
}

/** ClarificationExchange */
export interface ClarificationExchange {
  /**
   * Answer
   * @minLength 1
   * @maxLength 1000
   */
  answer: string;
  /**
   * Question
   * @minLength 1
   * @maxLength 500
   */
  question: string;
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
  area_label: string;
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
  description: string;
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
  /** Routing Reason */
  routing_reason?: string | null;
  /** Routing State */
  routing_state?: string | null;
  /** Status History */
  status_history?: object[];
  /** Summary */
  summary?: string | null;
  /** Ticket Id */
  ticket_id: number;
  /** Ticket Number */
  ticket_number: string;
  /** Title */
  title: string;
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
   * External Ai Consent
   * @default false
   */
  external_ai_consent?: boolean;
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

/** IntakePreview */
export interface IntakePreview {
  /** Language */
  language: "en" | "te";
  /**
   * Text
   * @minLength 3
   * @maxLength 5000
   */
  text: string;
}

/** LanguageUpdate */
export interface LanguageUpdate {
  /** Language */
  language: "en" | "te";
}

/** LocationConfirmationRequest */
export interface LocationConfirmationRequest {
  /**
   * Area Id
   * @exclusiveMin 0
   */
  area_id: number;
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
  /**
   * City Area Id
   * @exclusiveMin 0
   */
  city_area_id: number;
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

/** RuntimeStatus */
export interface RuntimeStatus {
  /** Api */
  api: "ready";
  /** Content Ai */
  content_ai: "ready" | "synthetic_only" | "approval_pending" | "unavailable";
  /** Database */
  database: "ready" | "unavailable";
  /** Liquibase */
  liquibase: "tracking" | "unavailable";
  /** Provider */
  provider: "deterministic-mock" | "openrouter";
  /** Workflow */
  workflow: "ready" | "unavailable";
}

/** StaffAvailabilityRequest */
export interface StaffAvailabilityRequest {
  /** Status */
  status: "AVAILABLE" | "UNAVAILABLE";
}

/** StaffCommentRequest */
export interface StaffCommentRequest {
  /**
   * Comment Text
   * @minLength 1
   * @maxLength 2000
   */
  comment_text: string;
  /**
   * Visibility
   * @default "PUBLIC"
   */
  visibility?: "PUBLIC" | "INTERNAL";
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
  first_name: string;
  /** Last Name */
  last_name: string;
  /** Permissions */
  permissions: string[];
  /** Preferred Language */
  preferred_language: "en" | "te";
  /** Roles */
  roles: string[];
  /** Work Queue */
  work_queue: StaffQueueItem[];
}

/** StaffPlanAction */
export interface StaffPlanAction {
  /**
   * Description
   * @minLength 1
   * @maxLength 500
   */
  description: string;
  /**
   * Evidence To Collect
   * @maxItems 5
   */
  evidence_to_collect?: string[];
}

/** StaffPlanReviewRequest */
export interface StaffPlanReviewRequest {
  /** Actions */
  actions?: StaffPlanAction[] | null;
  /** Decision */
  decision: "APPROVE" | "REJECT" | "MODIFY";
  /** Note */
  note?: string | null;
}

/** StaffProvisionRequest */
export interface StaffProvisionRequest {
  /** Application Role */
  application_role: "OFFICER" | "SUPERVISOR";
  /**
   * Department Id
   * @exclusiveMin 0
   */
  department_id: number;
  /**
   * Designation Role Id
   * @exclusiveMin 0
   */
  designation_role_id: number;
  /**
   * Employee Number
   * @minLength 1
   * @maxLength 100
   */
  employee_number: string;
  /**
   * First Name
   * @minLength 1
   * @maxLength 100
   */
  first_name: string;
  /**
   * Jurisdiction Area Ids
   * @maxItems 20
   * @minItems 1
   */
  jurisdiction_area_ids: number[];
  /**
   * Last Name
   * @minLength 1
   * @maxLength 100
   */
  last_name: string;
  /** Mobile */
  mobile: string;
  /** Official Email */
  official_email: string;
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

/** StaffVerificationCompleteRequest */
export interface StaffVerificationCompleteRequest {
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

/** StaffVerificationRequest */
export interface StaffVerificationRequest {
  /**
   * Contact
   * @minLength 3
   * @maxLength 320
   */
  contact: string;
}

/** ValidationError */
export interface ValidationError {
  /** Location */
  loc: (string | number)[];
  /** Message */
  msg: string;
  /** Error Type */
  type: string;
}

/** WorkflowResult */
export interface WorkflowResult {
  /** Category Hint */
  category_hint: "water" | "roads" | "other";
  /** Language */
  language: "en" | "te";
  /**
   * Official Grievance Created
   * @default false
   */
  official_grievance_created?: false;
  /** Provider */
  provider: "deterministic-mock";
  /** Status */
  status: "received" | "needs_review";
  /**
   * Summary
   * @minLength 1
   * @maxLength 500
   */
  summary: string;
}

export namespace Api {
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
    export type ResponseBody = any;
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
    export type ResponseBody = any;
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
    export type ResponseBody = any;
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
   * @description One-time local development bootstrap for the first fully verified citizen.
   * @tags administration
   * @name BootstrapFirstAdministratorApiV1AdminBootstrapPost
   * @summary Bootstrap First Administrator
   * @request POST:/api/v1/admin/bootstrap
   */
  export namespace BootstrapFirstAdministratorApiV1AdminBootstrapPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags administration
   * @name AdminProvisionCitizenApiV1AdminCitizensPost
   * @summary Admin Provision Citizen
   * @request POST:/api/v1/admin/citizens
   */
  export namespace AdminProvisionCitizenApiV1AdminCitizensPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = RegistrationRequest;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags identity
   * @name ProvisionedCitizenChallengeApiV1IdentityProvisionedCitizenChallengesPost
   * @summary Provisioned Citizen Challenge
   * @request POST:/api/v1/identity/provisioned-citizen/challenges
   */
  export namespace ProvisionedCitizenChallengeApiV1IdentityProvisionedCitizenChallengesPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = LoginChallengeRequest;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags identity
   * @name ProvisionedCitizenVerifyApiV1IdentityProvisionedCitizenVerifyPost
   * @summary Provisioned Citizen Verify
   * @request POST:/api/v1/identity/provisioned-citizen/verify
   */
  export namespace ProvisionedCitizenVerifyApiV1IdentityProvisionedCitizenVerifyPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = LoginVerifyRequest;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags administration
   * @name AdminStaffOptionsApiV1AdminStaffOptionsGet
   * @summary Admin Staff Options
   * @request GET:/api/v1/admin/staff/options
   */
  export namespace AdminStaffOptionsApiV1AdminStaffOptionsGet {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = AdminStaffOptions;
  }

  /**
   * No description
   * @tags administration
   * @name AdminProvisionStaffApiV1AdminStaffPost
   * @summary Admin Provision Staff
   * @request POST:/api/v1/admin/staff
   */
  export namespace AdminProvisionStaffApiV1AdminStaffPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = StaffProvisionRequest;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags identity
   * @name StaffVerificationChallengeApiV1IdentityStaffVerificationChallengesPost
   * @summary Staff Verification Challenge
   * @request POST:/api/v1/identity/staff-verification/challenges
   */
  export namespace StaffVerificationChallengeApiV1IdentityStaffVerificationChallengesPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = StaffVerificationRequest;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags identity
   * @name StaffVerificationCompleteApiV1IdentityStaffVerificationVerifyPost
   * @summary Staff Verification Complete
   * @request POST:/api/v1/identity/staff-verification/verify
   */
  export namespace StaffVerificationCompleteApiV1IdentityStaffVerificationVerifyPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = StaffVerificationCompleteRequest;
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
   * @tags staff
   * @name StaffSetAvailabilityApiV1StaffAvailabilityPost
   * @summary Staff Set Availability
   * @request POST:/api/v1/staff/availability
   */
  export namespace StaffSetAvailabilityApiV1StaffAvailabilityPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = StaffAvailabilityRequest;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags staff
   * @name StaffStartWorkApiV1StaffCasesTicketIdStartWorkPost
   * @summary Staff Start Work
   * @request POST:/api/v1/staff/cases/{ticket_id}/start-work
   */
  export namespace StaffStartWorkApiV1StaffCasesTicketIdStartWorkPost {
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
   * @tags staff
   * @name StaffReviewActionPlanApiV1StaffCasesTicketIdActionPlansPlanIdReviewPost
   * @summary Staff Review Action Plan
   * @request POST:/api/v1/staff/cases/{ticket_id}/action-plans/{plan_id}/review
   */
  export namespace StaffReviewActionPlanApiV1StaffCasesTicketIdActionPlansPlanIdReviewPost {
    export type RequestParams = {
      /** Plan Id */
      planId: number;
      /** Ticket Id */
      ticketId: number;
    };
    export type RequestQuery = {};
    export type RequestBody = StaffPlanReviewRequest;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags staff
   * @name StaffAddCommentApiV1StaffCasesTicketIdCommentsPost
   * @summary Staff Add Comment
   * @request POST:/api/v1/staff/cases/{ticket_id}/comments
   */
  export namespace StaffAddCommentApiV1StaffCasesTicketIdCommentsPost {
    export type RequestParams = {
      /** Ticket Id */
      ticketId: number;
    };
    export type RequestQuery = {};
    export type RequestBody = StaffCommentRequest;
    export type RequestHeaders = {};
    export type ResponseBody = any;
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
    export type ResponseBody = any;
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
   * @tags ai
   * @name UnderstandIntakeApiV1AiIntakeUnderstandingPost
   * @summary Understand Intake
   * @request POST:/api/v1/ai/intake/understanding
   */
  export namespace UnderstandIntakeApiV1AiIntakeUnderstandingPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = AIIntakeRequest;
    export type RequestHeaders = {};
    export type ResponseBody = AIIntakeResponse;
  }

  /**
   * No description
   * @tags ai
   * @name UnderstandVoiceIntakeApiV1AiIntakeVoicePost
   * @summary Understand Voice Intake
   * @request POST:/api/v1/ai/intake/voice
   */
  export namespace UnderstandVoiceIntakeApiV1AiIntakeVoicePost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = AIVoiceIntakeRequest;
    export type RequestHeaders = {};
    export type ResponseBody = AIIntakeResponse;
  }

  /**
   * No description
   * @tags ai
   * @name SynthesizeSpeechApiV1AiSpeechPost
   * @summary Synthesize Speech
   * @request POST:/api/v1/ai/speech
   */
  export namespace SynthesizeSpeechApiV1AiSpeechPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = AISpeechRequest;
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
    export type ResponseBody = any;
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
   * @tags identity
   * @name ListCitizenMessagesApiV1IdentityMessagesGet
   * @summary List Citizen Messages
   * @request GET:/api/v1/identity/messages
   */
  export namespace ListCitizenMessagesApiV1IdentityMessagesGet {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = CitizenMessage[];
  }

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
   * @tags grievances
   * @name ConfirmGrievanceLocationApiV1GrievancesTicketIdLocationPost
   * @summary Confirm Grievance Location
   * @request POST:/api/v1/grievances/{ticket_id}/location
   */
  export namespace ConfirmGrievanceLocationApiV1GrievancesTicketIdLocationPost {
    export type RequestParams = {
      /** Ticket Id */
      ticketId: number;
    };
    export type RequestQuery = {};
    export type RequestBody = LocationConfirmationRequest;
    export type RequestHeaders = {};
    export type ResponseBody = any;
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
    export type ResponseBody = any;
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
   * @tags runtime
   * @name RuntimeStatusApiV1RuntimeStatusGet
   * @summary Runtime Status
   * @request GET:/api/v1/runtime/status
   */
  export namespace RuntimeStatusApiV1RuntimeStatusGet {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = RuntimeStatus;
  }

  /**
   * No description
   * @tags workflow
   * @name IntakePreviewApiV1IntakePreviewPost
   * @summary Intake Preview
   * @request POST:/api/v1/intake/preview
   */
  export namespace IntakePreviewApiV1IntakePreviewPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = IntakePreview;
    export type RequestHeaders = {};
    export type ResponseBody = WorkflowResult;
  }

  /**
   * @description Exercise the configured provider using a fixed fictional narrative only.
   * @tags development
   * @name OpenrouterSyntheticSmokeApiV1DevOpenrouterSyntheticSmokePost
   * @summary Openrouter Synthetic Smoke
   * @request POST:/api/v1/dev/openrouter/synthetic-smoke
   */
  export namespace OpenrouterSyntheticSmokeApiV1DevOpenrouterSyntheticSmokePost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = never;
    export type RequestHeaders = {};
    export type ResponseBody = any;
  }

  /**
   * No description
   * @tags runtime
   * @name RuntimeWorkflowApiV1RuntimeWorkflowPost
   * @summary Runtime Workflow
   * @request POST:/api/v1/runtime/workflow
   */
  export namespace RuntimeWorkflowApiV1RuntimeWorkflowPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = IntakePreview;
    export type RequestHeaders = {};
    export type ResponseBody = WorkflowResult;
  }

  /**
   * No description
   * @tags development
   * @name DevelopmentWorkflowApiV1DevWorkflowPost
   * @summary Development Workflow
   * @request POST:/api/v1/dev/workflow
   */
  export namespace DevelopmentWorkflowApiV1DevWorkflowPost {
    export type RequestParams = {};
    export type RequestQuery = {};
    export type RequestBody = IntakePreview;
    export type RequestHeaders = {};
    export type ResponseBody = WorkflowResult;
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
