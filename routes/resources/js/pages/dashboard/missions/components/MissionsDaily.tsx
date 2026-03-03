import { MissionsManagement } from './MissionsManagement';

export default function MissionsDaily({ onRefreshCounts }: { onRefreshCounts?: () => void }) {
    return (
        <MissionsManagement type="daily_mission" onRefreshCounts={onRefreshCounts} />
    );
}
