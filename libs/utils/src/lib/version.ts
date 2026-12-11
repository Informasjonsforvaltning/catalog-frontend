import { Version } from "@catalog-frontend/types";

type VersionInput = {
  major?: unknown;
  minor?: unknown;
  patch?: unknown;
} | null;

const toVersionPart = (value: unknown): number | undefined => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }
  const number = Number(value);
  return Number.isNaN(number) ? undefined : number;
};

/** Returns a complete Version, or null when all parts are empty. */
export const normalizeVersion = (
  version?: VersionInput | Version,
): Version | null => {
  if (!version) {
    return null;
  }

  const major = toVersionPart(version.major);
  const minor = toVersionPart(version.minor);
  const patch = toVersionPart(version.patch);

  if (major === undefined && minor === undefined && patch === undefined) {
    return null;
  }

  if (major === undefined || minor === undefined || patch === undefined) {
    return null;
  }

  return { major, minor, patch };
};

export const compareVersion = (
  v1: Version | null | undefined,
  v2: Version | null | undefined,
) => {
  if (v1 == null && v2 == null) return 0;
  if (v1 == null) return -1;
  if (v2 == null) return 1;

  const v1String = `${v1.major}.${v1.minor}.${v1.patch}`;
  const v2String = `${v2.major}.${v2.minor}.${v2.patch}`;

  // vnum stores each numeric
  // part of version
  let vnum1 = 0;
  let vnum2 = 0;

  // loop until both strings are processed
  for (let i = 0, j = 0; i < v1String.length || j < v2String.length; ) {
    // storing numeric part of
    // version 1 in vnum1
    while (i < v1String.length && v1String[i] !== "." && v1String[i] !== "-") {
      vnum1 = vnum1 * 10 + +v1String[i];
      i++;
    }

    // storing numeric part of
    // version 2 in vnum2
    while (j < v2String.length && v2String[j] !== "." && v2String[j] !== "-") {
      vnum2 = vnum2 * 10 + +v2String[j];
      j++;
    }

    if (vnum1 > vnum2) return 1;
    if (vnum2 > vnum1) return -1;

    // if equal, reset variables and
    // go for next numeric part
    vnum1 = 0;
    vnum2 = 0;
    i++;
    j++;
  }
  return 0;
};

export const versionToString = (version?: Version | null) =>
  `${version?.major}.${version?.minor}.${version?.patch}`;

const SEMVER_PATTERN = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

/** Parses a `major.minor.patch` string into a Version, or null when it is not one. */
export const parseVersion = (value?: string | null): Version | null => {
  const match = value ? SEMVER_PATTERN.exec(value) : null;
  if (!match) {
    return null;
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
};
