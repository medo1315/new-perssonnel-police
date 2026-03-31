import { MissionsManagement } from './MissionsManagement';

export default function MissionsPeacekeeping({ onRefreshCounts, countMode }: { onRefreshCounts?: () => void; countMode?: 'active' | 'all' }) {
    return (
        <MissionsManagement type="un_mission" onRefreshCounts={onRefreshCounts} countMode={countMode} />
    );
}
