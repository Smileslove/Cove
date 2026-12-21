import { siGithub } from 'simple-icons';

interface GitHubIconProps {
  className?: string;
}

export function GitHubIcon({ className = 'h-3.5 w-3.5' }: GitHubIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`${className} fill-current`}
      aria-hidden="true"
    >
      <path d={siGithub.path} />
    </svg>
  );
}
