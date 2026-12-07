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

export namespace Api {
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
