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
  /** Language */
  language: "en" | "te";
  /**
   * Text
   * @minLength 1
   * @maxLength 5000
   */
  text: string;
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
  /** Description */
  description: string;
  /** Incident Area Id */
  incident_area_id: number;
  /** Language Code */
  language_code: string;
  /** Ticket Id */
  ticket_id: number;
  /** Ticket Number */
  ticket_number: string;
  /** Title */
  title: string;
}

/** GrievanceSubmitRequest */
export interface GrievanceSubmitRequest {
  /**
   * Description
   * @minLength 1
   * @maxLength 10000
   */
  description: string;
  /**
   * Idempotency Key
   * @format uuid
   */
  idempotency_key: string;
  /**
   * Incident Area Id
   * @exclusiveMin 0
   */
  incident_area_id: number;
  /** Language */
  language: "en" | "te";
  /** Source Channel */
  source_channel: "WEB" | "MOBILE";
  /**
   * Title
   * @minLength 1
   * @maxLength 200
   */
  title: string;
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

/** IntakeUnderstanding */
export interface IntakeUnderstanding {
  /** Clarification Question */
  clarification_question: string | null;
  /** Language */
  language: "en" | "te" | "unknown";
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
  /** Uncertainty */
  uncertainty: string | null;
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
  /** Database */
  database: "ready" | "unavailable";
  /** Liquibase */
  liquibase: "tracking" | "unavailable";
  /** Provider */
  provider: "deterministic-mock" | "openrouter";
  /** Workflow */
  workflow: "ready" | "unavailable";
}

/** StaffDashboard */
export interface StaffDashboard {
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
    export type ResponseBody = IntakeUnderstanding;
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
}
