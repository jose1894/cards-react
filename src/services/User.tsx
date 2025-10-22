import useUserService from '@/hooks/useUserService';

// Re-export the hook. Avoid exporting hook aliases or other non-component
// values from .tsx files to keep fast-refresh/HMR stable.
export { useUserService };
export default useUserService;