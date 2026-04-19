const fs = require('fs');
const content = fs.readFileSync('resources/js/pages/dashboard/DashboardTest.tsx', 'utf8');
const lines = content.split('\n');

const unifiedCardsCode = `    const unifiedCards = [
        {
            id: 'main',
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
            extraPreviewCount: 0,
            isDialog: true,
            dialogType: 'navigation_tiles',
            dialogData: navigationGroups.find(g => g.key === 'main')
        },
        {
            id: 'ledger43',
            title: 'دفـــــتـــــر ٤٣',
            description: 'عرض ومراجعة التمام اليومي',
            icon: BookOpen,
            route: 'reports.ledger43',
            iconBg: 'bg-emerald-100',
            iconColor: 'text-emerald-600',
            borderColor: 'border-emerald-200/90',
            statValue: null,
            statLabel: null,
            previewLabels: ['دفتر 43', 'يومية التمام'],
            extraPreviewCount: 0,
            isDialog: false,
        },
        {
            id: 'vacations',
            title: 'الأجـــــــــازات',
            description: 'إدارة وتسكين أجازات الأفراد',
            icon: Calendar,
            route: 'vacations.index',
            iconBg: 'bg-amber-100',
            iconColor: 'text-amber-600',
            borderColor: 'border-amber-200/90',
            statValue: today_leaves_count ?? 0,
            statLabel: 'أجازات اليوم',
            previewLabels: ['دورية', 'خاصة', 'مرضية', 'طارئة'],
            extraPreviewCount: 0,
            isDialog: false,
        },
        {
            id: 'teams',
            title: 'الـــــفـــــرق',
            description: 'متابعة وتوزيع الفرق التعليمية',
            icon: Users,
            route: 'teams.index',
            iconBg: 'bg-rose-100',
            iconColor: 'text-rose-600',
            borderColor: 'border-rose-200/90',
            statValue: statistics?.teams ?? 0,
            statLabel: 'الفرق الحالية',
            previewLabels: teamsSectionPreviewTitles,
            extraPreviewCount: remainingTeamsGroupsCount,
            isDialog: true,
            dialogType: 'specialized_cards',
            dialogData: teamsShortcutGroups
        },
        {
            id: 'specialized',
            title: 'التقارير السرية والترقيات والعلاوات',
            description: 'وصول مباشر لدفاتر التقارير السرية والترقيات والعلاوات.',
            icon: Sparkles,
            route: '',
            iconBg: 'bg-blue-100',
            iconColor: 'text-blue-700',
            borderColor: 'border-blue-200/90',
            statValue: null,
            statLabel: null,
            previewLabels: specializedSectionPreviewTitles,
            extraPreviewCount: remainingSpecializedGroupsCount,
            isDialog: true,
            dialogType: 'specialized_cards',
            dialogData: specializedShortcutGroups
        },
        {
            id: 'secondary',
            title: 'التنقلات والاعارة والجامعات',
            description: 'وصول مباشر لحركة التنقلات والخارجية.',
            icon: Repeat,
            route: '',
            iconBg: 'bg-fuchsia-100',
            iconColor: 'text-fuchsia-700',
            borderColor: 'border-fuchsia-200/90',
            statValue: null,
            statLabel: null,
            previewLabels: secondarySectionPreviewTitles,
            extraPreviewCount: remainingSecondaryGroupsCount,
            isDialog: true,
            dialogType: 'specialized_cards',
            dialogData: secondaryShortcutGroups
        }
    ];

    return (`;

const returnIndex = lines.findIndex(l => l.trim() === 'return (');
if (returnIndex !== -1) {
    lines[returnIndex] = unifiedCardsCode;
}

const renderGridCode = `                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {unifiedCards.map((card, idx) => {
                        if (!card) return null;
                        
                        const cardElement = (
                            <button
                                key={\`unified-card-\${idx}\`}
                                type="button"
                                onClick={() => !card.isDialog && card.route && router.visit(route(card.route))}
                                className={\`group flex bg-slate-50/65 hover:bg-slate-50/85 flex-col items-start justify-between rounded-[28px] border p-5 text-right cursor-pointer shadow-[0_8px_30px_-12px_rgba(0,0,0,0.12)] w-full h-full \${card.borderColor}\`}
                            >
                                <div className="flex w-full items-start gap-4">
                                    <div className={\`mb-4 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl \${card.iconBg}\`}>
                                        <card.icon className={\`h-7 w-7 \${card.iconColor}\`} />
                                    </div>
                                    <div className="flex-1 text-right">
                                        <div className="flex gap-3 items-center">
                                            <h3 className="block text-xl font-black leading-tight text-slate-900">{card.title}</h3>
                                            {card.statValue !== null && (
                                                <div >
                                                    <span className={\`rounded-xl px-2.5 py-1 text-xs font-bold leading-none \${card.iconBg} \${card.iconColor}\`}>
                                                        {toArabicNumerals(card.statValue)} {card.statLabel}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                        <p className="mt-2 block text-sm leading-relaxed text-slate-500 font-medium">{card.description}</p>
                                        
                                        <div className="mt-4 flex flex-wrap justify-start gap-2">
                                            {card.previewLabels && card.previewLabels.map((lbl, i) => (
                                                <span
                                                    key={\`preview-lbl-\${i}\`}
                                                    className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700"
                                                >
                                                    {lbl}
                                                </span>
                                            ))}
                                            {card.extraPreviewCount > 0 && (
                                                <span className="rounded-full border border-dashed border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-500">
                                                    +{toArabicNumerals(card.extraPreviewCount)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </button>
                        );

                        if (card.isDialog && card.dialogData) {
                            return (
                                <Dialog key={\`dialog-\${card.id}\`}>
                                    <DialogTrigger asChild>
                                        {cardElement}
                                    </DialogTrigger>
                                    <DialogContent 
                                        className="max-h-[95vh] overflow-y-auto !max-w-[1800px]" 
                                        style={{ maxWidth: '1800px', width: '98vw' }}
                                        dir="rtl"
                                    >
                                        <DialogHeader>
                                            <DialogTitle className="flex items-center gap-3 text-2xl font-black text-slate-900 mb-2">
                                                <div className={\`rounded-2xl p-2.5 \${card.iconBg}\`}>
                                                    <card.icon className={\`h-6 w-6 \${card.iconColor}\`} />
                                                </div>
                                                {card.title}
                                            </DialogTitle>
                                        </DialogHeader>

                                        {card.dialogType === 'navigation_tiles' && (
                                            <div className="grid grid-cols-3 gap-4 lg:grid-cols-2 mt-4 pb-4">
                                                {card.dialogData.items.map((item) => (
                                                    <NavigationTile
                                                        key={\`dialog-nav-\${item.routeName}\`}
                                                        item={item}
                                                        group={card.dialogData}
                                                        unreadCount={unreadCount}
                                                    />
                                                ))}
                                            </div>
                                        )}

                                        {card.dialogType === 'specialized_cards' && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-4 pb-4">
                                                {card.dialogData.map((group) => (
                                                    <SpecializedShortcutGroupCard key={\`spec-\${group.key}\`} group={group} />
                                                ))}
                                            </div>
                                        )}
                                    </DialogContent>
                                </Dialog>
                            );
                        }

                        return cardElement;
                    })}
                </div>`;

const startIndex = lines.findIndex(l => l.includes('<div className="grid grid-cols-3 gap-4 2xl:grid-cols-2">'));
const endIndex = lines.findIndex(l => l.trim() === '</DashboardLayout>');
if (startIndex !== -1 && endIndex !== -1) {
    const newLines = [...lines.slice(0, startIndex), renderGridCode, '            </div>', lines[endIndex], ...lines.slice(endIndex + 1)];
    fs.writeFileSync('resources/js/pages/dashboard/DashboardTest.tsx', newLines.join('\n'));
    console.log('Update Successful!');
} else {
    console.log('Could not find start/end bounds for mapping');
}
