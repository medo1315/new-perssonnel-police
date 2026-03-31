import { MissionsManagement } from './MissionsManagement';

export default function MissionsDaily({ onRefreshCounts, countMode }: { onRefreshCounts?: () => void; countMode?: 'active' | 'all' }) {
    return (
        <MissionsManagement type="daily_mission" onRefreshCounts={onRefreshCounts} countMode={countMode} />
    );
}
