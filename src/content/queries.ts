// One read per v4 collection. The site never reads the v1 or v2 collections.
//
// Every collection query filters on published == true. The security rules reject a query without it,
// so a draft can't leak (docs/CONTENT-MODEL.md section 6). No orderBy: mappers.ts sorts, so no
// composite indexes are needed.

import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore/lite";

import { db } from "./firestore";
import type {
  RawCertification,
  RawEducation,
  RawJob,
  RawProfile,
  RawProject,
  RawProjectCategory,
  RawSkillGroup,
  WithId,
} from "./raw";

export const COLLECTIONS = {
  profile: "profile",
  jobs: "jobs",
  projects: "projects",
  projectCategories: "projectCategories",
  skills: "skills",
  education: "education",
  certifications: "certifications",
} as const;

const PROFILE_DOC_ID = "main";

async function publishedDocs<T>(name: string): Promise<WithId<T>[]> {
  const snapshot = await getDocs(query(collection(db(), name), where("published", "==", true)));
  // The cast is the boundary between untyped Firestore data and raw.ts. Mappers check every field.
  return snapshot.docs.map((snap) => ({ ...(snap.data() as T), id: snap.id }));
}

export async function fetchProfile(): Promise<RawProfile> {
  const snapshot = await getDoc(doc(db(), COLLECTIONS.profile, PROFILE_DOC_ID));
  if (!snapshot.exists()) throw new Error(`${COLLECTIONS.profile}/${PROFILE_DOC_ID} doesn't exist.`);
  return snapshot.data() as RawProfile;
}

export const fetchJobs = () => publishedDocs<RawJob>(COLLECTIONS.jobs);
export const fetchProjects = () => publishedDocs<RawProject>(COLLECTIONS.projects);
export const fetchProjectCategories = () => publishedDocs<RawProjectCategory>(COLLECTIONS.projectCategories);
export const fetchSkills = () => publishedDocs<RawSkillGroup>(COLLECTIONS.skills);
export const fetchEducation = () => publishedDocs<RawEducation>(COLLECTIONS.education);
export const fetchCertifications = () => publishedDocs<RawCertification>(COLLECTIONS.certifications);
