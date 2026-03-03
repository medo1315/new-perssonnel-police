import HomeController from './HomeController'
import VacationController from './VacationController'
import SecretMonitoringController from './SecretMonitoringController'
import PromotionController from './PromotionController'
import RankController from './RankController'
import PersonController from './PersonController'
import DepartmentController from './DepartmentController'
import LedgersController from './LedgersController'
import PersonRecordController from './PersonRecordController'
import ActivityLogController from './ActivityLogController'
import BackupController from './BackupController'
import NotificationController from './NotificationController'
import NotificationSettingsController from './NotificationSettingsController'
import UserController from './UserController'
import RoleController from './RoleController'
import ScannerController from './ScannerController'
import TeamController from './TeamController'
import CourseTypeController from './CourseTypeController'
import Settings from './Settings'
const Controllers = {
    HomeController: Object.assign(HomeController, HomeController),
VacationController: Object.assign(VacationController, VacationController),
SecretMonitoringController: Object.assign(SecretMonitoringController, SecretMonitoringController),
PromotionController: Object.assign(PromotionController, PromotionController),
RankController: Object.assign(RankController, RankController),
PersonController: Object.assign(PersonController, PersonController),
DepartmentController: Object.assign(DepartmentController, DepartmentController),
LedgersController: Object.assign(LedgersController, LedgersController),
PersonRecordController: Object.assign(PersonRecordController, PersonRecordController),
ActivityLogController: Object.assign(ActivityLogController, ActivityLogController),
BackupController: Object.assign(BackupController, BackupController),
NotificationController: Object.assign(NotificationController, NotificationController),
NotificationSettingsController: Object.assign(NotificationSettingsController, NotificationSettingsController),
UserController: Object.assign(UserController, UserController),
RoleController: Object.assign(RoleController, RoleController),
ScannerController: Object.assign(ScannerController, ScannerController),
TeamController: Object.assign(TeamController, TeamController),
CourseTypeController: Object.assign(CourseTypeController, CourseTypeController),
Settings: Object.assign(Settings, Settings),
}

export default Controllers