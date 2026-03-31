import { MissionsManagement } from './MissionsManagement';

export default function MissionsExternal({ onRefreshCounts, countMode }: { onRefreshCounts?: () => void; countMode?: 'active' | 'all' }) {
    return (
        <MissionsManagement type="external_mission" onRefreshCounts={onRefreshCounts} countMode={countMode} />
    );
}
