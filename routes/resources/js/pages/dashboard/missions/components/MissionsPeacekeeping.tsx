import { MissionsManagement } from './MissionsManagement';

export default function MissionsPeacekeeping({ onRefreshCounts }: { onRefreshCounts?: () => void }) {
    return (
        <MissionsManagement type="un_mission" onRefreshCounts={onRefreshCounts} />
    );
}
