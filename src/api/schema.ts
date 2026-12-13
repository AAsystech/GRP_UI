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
  provider: "deterministic-mock";
  /** Workflow */
  workflow: "ready" | "unavailable";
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
