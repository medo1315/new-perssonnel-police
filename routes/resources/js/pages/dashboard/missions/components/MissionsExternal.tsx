import { MissionsManagement } from './MissionsManagement';

export default function MissionsExternal({ onRefreshCounts }: { onRefreshCounts?: () => void }) {
    return (
        <MissionsManagement type="external_mission" onRefreshCounts={onRefreshCounts} />
    );
}
