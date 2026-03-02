import { MissionsManagement } from './MissionsManagement';

export default function MissionsInternal({ onRefreshCounts }: { onRefreshCounts?: () => void }) {
    return (
        <MissionsManagement type="internal_mission" onRefreshCounts={onRefreshCounts} />
    );
}
