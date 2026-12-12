import ArchiveExperience from '@/src/components/ArchiveExperience';
import { ARCHIVE_PROFILE, ARCHIVE_PROJECTS } from '@/src/data/archives';

export default function HomePage() {
  return (
    <ArchiveExperience
      projects={ARCHIVE_PROJECTS}
      profile={ARCHIVE_PROFILE}
    />
  );
}
