const fs = require('fs');

let code = fs.readFileSync('resources/js/pages/dashboard/DashboardTest.tsx', 'utf8');

// 1. Update filteredGroups
code = code.replace(/const filteredGroups = navigationGroups\.filter\(g => g\.key === 'main'\);/g, "const filteredGroups = navigationGroups.filter(g => g.key !== 'main');");

// 2. Replace 'دفتر ٤٣' object with 'القائمة الرئيسية'
const topCardSearch =                         {
                            title: 'دفتر ٤٣',
                            description: 'عرض ومراجعة التمام اليومي',
                            icon: BookOpen,
                            route: 'reports.ledger43',
                            iconBg: 'bg-amber-100',
                            iconColor: 'text-amber-600',
                            borderColor: 'border-amber-200/90',
                            statValue: null,
                            statLabel: null,
                            previewLabels: ['دفتر 43', 'اليومية'],
                        },;

const topCardReplace =                         {
                            title: 'القائمة الرئيسية',
                            description: 'أهم شاشات الإدارة الأساسية داخل النظام.',
                            icon: Home,
                            route: '',
                            iconBg: 'bg-indigo-100',
                            iconColor: 'text-indigo-600',
                            borderColor: 'border-indigo-200/90',
                            statValue: null,
                            statLabel: null,
                            previewLabels: ['الرئيسية', 'قوة الإدارة', 'السائقين'],
                            isDialog: true,
                            isMain: true,
                        },;
code = code.replace(topCardSearch, topCardReplace);

// 3. Add Dialog logic for isMain
const dialogSearch =                         if (card.isDialog && card.title === 'الفرق' && teamsShortcutGroups.length > 0) {;
const dialogReplace =                         if (card.isDialog && card.isMain) {
                            const mainGroup = dashboardNavigationGroups.find(g => g.key === 'main');
                            if (!mainGroup) return cardElement;
                            return (
                                <Dialog key={\quick-card-dialog-main\}>
                                    <DialogTrigger asChild>
                                        {cardElement}
                                    </DialogTrigger>
                                    <DialogContent 
                                        className="max-h-[95vh] overflow-y-auto !max-w-[1800px]" 
                                        style={{ maxWidth: '1800px', width: '98vw' }}
                                        dir="rtl"
                                    >
                                        <DialogHeader>
                                            <DialogTitle className="flex items-center gap-2 text-2xl font-black text-slate-900 mb-2">
                                                <div className="rounded-2xl p-2.5 bg-indigo-100">
                                                    <Home className="h-6 w-6 text-indigo-600" />
                                                </div>
                                                {card.title}
                                            </DialogTitle>
                                        </DialogHeader>
                                        <div className="grid grid-cols-3 gap-4 lg:grid-cols-2 mt-4 pb-4">
                                            {mainGroup.items.map((item) => (
                                                <NavigationTile
                                                    key={\main-\\}
                                                    item={item}
                                                    group={mainGroup}
                                                    unreadCount={unreadCount}
                                                />
                                            ))}
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            );
                        }

                        if (card.isDialog && card.title === 'الفرق' && teamsShortcutGroups.length > 0) {;

code = code.replace(dialogSearch, dialogReplace);

fs.writeFileSync('resources/js/pages/dashboard/DashboardTest.tsx', code);
console.log('Update successful');
