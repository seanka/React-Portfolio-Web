// The page's data, one resource per kind of content: fetched with queries.ts, cleaned with
// mappers.ts and shared through useResource. Section hooks (the view models) start here.
// A mapper that throws puts its resource in the error state, the same as a failed request.

import {
  mapCertifications,
  mapEducation,
  mapProfile,
  mapProjects,
  mapSkills,
  mapWorkHistory,
} from "./mappers";
import {
  fetchCertifications,
  fetchEducation,
  fetchJobs,
  fetchProfile,
  fetchProjectCategories,
  fetchProjects,
  fetchSkills,
} from "./queries";
import { loadResource, useResource } from "./useResource";

const loadProfile = async () => mapProfile(await fetchProfile(), new Date());

const loadWorkHistory = async () => mapWorkHistory(await fetchJobs());

const loadProjects = async () => {
  const [projects, categories, workHistory] = await Promise.all([
    fetchProjects(),
    fetchProjectCategories(),
    // Shares the work history request. Only used to check jobId references, so a failure here
    // leaves them unchecked instead of failing the projects.
    loadResource("workHistory", loadWorkHistory).catch(() => undefined),
  ]);
  return mapProjects({ projects, categories, jobIds: workHistory?.jobs.map((job) => job.id) });
};

const loadSkills = async () => mapSkills(await fetchSkills());

const loadEducation = async () => mapEducation(await fetchEducation());

const loadCertifications = async () => mapCertifications(await fetchCertifications());

/** Intro and Contact. */
export const useProfile = () => useResource("profile", loadProfile);

/** Experience, and the Intro "Now" line. */
export const useWorkHistory = () => useResource("workHistory", loadWorkHistory);

/** Featured iOS work and More projects. */
export const useProjects = () => useResource("projects", loadProjects);

export const useSkills = () => useResource("skills", loadSkills);

export const useEducation = () => useResource("education", loadEducation);

export const useCertifications = () => useResource("certifications", loadCertifications);
