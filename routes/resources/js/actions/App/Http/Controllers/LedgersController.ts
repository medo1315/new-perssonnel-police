import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:23
 * @route '/ledgers'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/ledgers',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:23
 * @route '/ledgers'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:23
 * @route '/ledgers'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:23
 * @route '/ledgers'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:23
 * @route '/ledgers'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:23
 * @route '/ledgers'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:23
 * @route '/ledgers'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:30
 * @route '/ledgers/all'
 */
export const all = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: all.url(options),
    method: 'get',
})

all.definition = {
    methods: ["get","head"],
    url: '/ledgers/all',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:30
 * @route '/ledgers/all'
 */
all.url = (options?: RouteQueryOptions) => {
    return all.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:30
 * @route '/ledgers/all'
 */
all.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: all.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:30
 * @route '/ledgers/all'
 */
all.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: all.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:30
 * @route '/ledgers/all'
 */
    const allForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: all.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:30
 * @route '/ledgers/all'
 */
        allForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: all.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:30
 * @route '/ledgers/all'
 */
        allForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: all.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    all.form = allForm
/**
* @see \App\Http\Controllers\LedgersController::alimonyReport
 * @see app/Http/Controllers/LedgersController.php:925
 * @route '/ledgers/alimony-report'
 */
export const alimonyReport = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: alimonyReport.url(options),
    method: 'get',
})

alimonyReport.definition = {
    methods: ["get","head"],
    url: '/ledgers/alimony-report',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::alimonyReport
 * @see app/Http/Controllers/LedgersController.php:925
 * @route '/ledgers/alimony-report'
 */
alimonyReport.url = (options?: RouteQueryOptions) => {
    return alimonyReport.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::alimonyReport
 * @see app/Http/Controllers/LedgersController.php:925
 * @route '/ledgers/alimony-report'
 */
alimonyReport.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: alimonyReport.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::alimonyReport
 * @see app/Http/Controllers/LedgersController.php:925
 * @route '/ledgers/alimony-report'
 */
alimonyReport.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: alimonyReport.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::alimonyReport
 * @see app/Http/Controllers/LedgersController.php:925
 * @route '/ledgers/alimony-report'
 */
    const alimonyReportForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: alimonyReport.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::alimonyReport
 * @see app/Http/Controllers/LedgersController.php:925
 * @route '/ledgers/alimony-report'
 */
        alimonyReportForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: alimonyReport.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::alimonyReport
 * @see app/Http/Controllers/LedgersController.php:925
 * @route '/ledgers/alimony-report'
 */
        alimonyReportForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: alimonyReport.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    alimonyReport.form = alimonyReportForm
/**
* @see \App\Http\Controllers\LedgersController::alimonyReportData
 * @see app/Http/Controllers/LedgersController.php:936
 * @route '/api/ledgers/alimony-report-data'
 */
export const alimonyReportData = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: alimonyReportData.url(options),
    method: 'get',
})

alimonyReportData.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/alimony-report-data',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::alimonyReportData
 * @see app/Http/Controllers/LedgersController.php:936
 * @route '/api/ledgers/alimony-report-data'
 */
alimonyReportData.url = (options?: RouteQueryOptions) => {
    return alimonyReportData.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::alimonyReportData
 * @see app/Http/Controllers/LedgersController.php:936
 * @route '/api/ledgers/alimony-report-data'
 */
alimonyReportData.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: alimonyReportData.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::alimonyReportData
 * @see app/Http/Controllers/LedgersController.php:936
 * @route '/api/ledgers/alimony-report-data'
 */
alimonyReportData.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: alimonyReportData.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::alimonyReportData
 * @see app/Http/Controllers/LedgersController.php:936
 * @route '/api/ledgers/alimony-report-data'
 */
    const alimonyReportDataForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: alimonyReportData.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::alimonyReportData
 * @see app/Http/Controllers/LedgersController.php:936
 * @route '/api/ledgers/alimony-report-data'
 */
        alimonyReportDataForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: alimonyReportData.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::alimonyReportData
 * @see app/Http/Controllers/LedgersController.php:936
 * @route '/api/ledgers/alimony-report-data'
 */
        alimonyReportDataForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: alimonyReportData.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    alimonyReportData.form = alimonyReportDataForm
/**
* @see \App\Http\Controllers\LedgersController::categoryView
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
export const categoryView = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categoryView.url(args, options),
    method: 'get',
})

categoryView.definition = {
    methods: ["get","head"],
    url: '/ledgers/category/{category}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::categoryView
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
categoryView.url = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { category: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    category: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        category: args.category,
                }

    return categoryView.definition.url
            .replace('{category}', parsedArgs.category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::categoryView
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
categoryView.get = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categoryView.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::categoryView
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
categoryView.head = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: categoryView.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::categoryView
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
    const categoryViewForm = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: categoryView.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::categoryView
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
        categoryViewForm.get = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: categoryView.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::categoryView
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
        categoryViewForm.head = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: categoryView.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    categoryView.form = categoryViewForm
/**
* @see \App\Http\Controllers\LedgersController::viewLedger
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
export const viewLedger = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: viewLedger.url(args, options),
    method: 'get',
})

viewLedger.definition = {
    methods: ["get","head"],
    url: '/ledgers/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::viewLedger
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
viewLedger.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return viewLedger.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::viewLedger
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
viewLedger.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: viewLedger.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::viewLedger
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
viewLedger.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: viewLedger.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::viewLedger
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
    const viewLedgerForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: viewLedger.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::viewLedger
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
        viewLedgerForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: viewLedger.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::viewLedger
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
        viewLedgerForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: viewLedger.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    viewLedger.form = viewLedgerForm
/**
* @see \App\Http\Controllers\LedgersController::getEntriesCount
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
export const getEntriesCount = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getEntriesCount.url(args, options),
    method: 'get',
})

getEntriesCount.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/entries/count',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::getEntriesCount
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
getEntriesCount.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return getEntriesCount.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::getEntriesCount
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
getEntriesCount.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getEntriesCount.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::getEntriesCount
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
getEntriesCount.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getEntriesCount.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::getEntriesCount
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
    const getEntriesCountForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getEntriesCount.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::getEntriesCount
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
        getEntriesCountForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getEntriesCount.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::getEntriesCount
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
        getEntriesCountForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getEntriesCount.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getEntriesCount.form = getEntriesCountForm
/**
* @see \App\Http\Controllers\LedgersController::getWeaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
export const getWeaponsBanCounts = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getWeaponsBanCounts.url(args, options),
    method: 'get',
})

getWeaponsBanCounts.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/weapons-ban-counts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::getWeaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
getWeaponsBanCounts.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return getWeaponsBanCounts.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::getWeaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
getWeaponsBanCounts.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getWeaponsBanCounts.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::getWeaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
getWeaponsBanCounts.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getWeaponsBanCounts.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::getWeaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
    const getWeaponsBanCountsForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getWeaponsBanCounts.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::getWeaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
        getWeaponsBanCountsForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getWeaponsBanCounts.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::getWeaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
        getWeaponsBanCountsForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getWeaponsBanCounts.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getWeaponsBanCounts.form = getWeaponsBanCountsForm
/**
* @see \App\Http\Controllers\LedgersController::getEntries
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
export const getEntries = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getEntries.url(args, options),
    method: 'get',
})

getEntries.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/entries',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::getEntries
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
getEntries.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return getEntries.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::getEntries
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
getEntries.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getEntries.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::getEntries
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
getEntries.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getEntries.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::getEntries
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
    const getEntriesForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getEntries.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::getEntries
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
        getEntriesForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getEntries.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::getEntries
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
        getEntriesForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getEntries.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getEntries.form = getEntriesForm
/**
* @see \App\Http\Controllers\LedgersController::getLedgerDefinition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
export const getLedgerDefinition = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getLedgerDefinition.url(args, options),
    method: 'get',
})

getLedgerDefinition.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/definition',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::getLedgerDefinition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
getLedgerDefinition.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return getLedgerDefinition.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::getLedgerDefinition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
getLedgerDefinition.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getLedgerDefinition.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::getLedgerDefinition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
getLedgerDefinition.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getLedgerDefinition.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::getLedgerDefinition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
    const getLedgerDefinitionForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getLedgerDefinition.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::getLedgerDefinition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
        getLedgerDefinitionForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getLedgerDefinition.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::getLedgerDefinition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
        getLedgerDefinitionForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getLedgerDefinition.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getLedgerDefinition.form = getLedgerDefinitionForm
/**
* @see \App\Http\Controllers\LedgersController::getEntry
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
export const getEntry = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getEntry.url(args, options),
    method: 'get',
})

getEntry.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/entries/{entryId}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::getEntry
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
getEntry.url = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                    entryId: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                                entryId: args.entryId,
                }

    return getEntry.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace('{entryId}', parsedArgs.entryId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::getEntry
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
getEntry.get = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getEntry.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::getEntry
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
getEntry.head = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getEntry.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::getEntry
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
    const getEntryForm = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getEntry.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::getEntry
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
        getEntryForm.get = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getEntry.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::getEntry
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
        getEntryForm.head = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getEntry.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getEntry.form = getEntryForm
/**
* @see \App\Http\Controllers\LedgersController::storeEntry
 * @see app/Http/Controllers/LedgersController.php:437
 * @route '/api/ledgers/{id}/entries'
 */
export const storeEntry = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeEntry.url(args, options),
    method: 'post',
})

storeEntry.definition = {
    methods: ["post"],
    url: '/api/ledgers/{id}/entries',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\LedgersController::storeEntry
 * @see app/Http/Controllers/LedgersController.php:437
 * @route '/api/ledgers/{id}/entries'
 */
storeEntry.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return storeEntry.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::storeEntry
 * @see app/Http/Controllers/LedgersController.php:437
 * @route '/api/ledgers/{id}/entries'
 */
storeEntry.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeEntry.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\LedgersController::storeEntry
 * @see app/Http/Controllers/LedgersController.php:437
 * @route '/api/ledgers/{id}/entries'
 */
    const storeEntryForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeEntry.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\LedgersController::storeEntry
 * @see app/Http/Controllers/LedgersController.php:437
 * @route '/api/ledgers/{id}/entries'
 */
        storeEntryForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeEntry.url(args, options),
            method: 'post',
        })
    
    storeEntry.form = storeEntryForm
/**
* @see \App\Http\Controllers\LedgersController::updateEntry
 * @see app/Http/Controllers/LedgersController.php:536
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
export const updateEntry = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateEntry.url(args, options),
    method: 'put',
})

updateEntry.definition = {
    methods: ["put"],
    url: '/api/ledgers/{id}/entries/{entryIndex}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\LedgersController::updateEntry
 * @see app/Http/Controllers/LedgersController.php:536
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
updateEntry.url = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                    entryIndex: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                                entryIndex: args.entryIndex,
                }

    return updateEntry.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace('{entryIndex}', parsedArgs.entryIndex.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::updateEntry
 * @see app/Http/Controllers/LedgersController.php:536
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
updateEntry.put = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateEntry.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\LedgersController::updateEntry
 * @see app/Http/Controllers/LedgersController.php:536
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
    const updateEntryForm = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateEntry.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\LedgersController::updateEntry
 * @see app/Http/Controllers/LedgersController.php:536
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
        updateEntryForm.put = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateEntry.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateEntry.form = updateEntryForm
/**
* @see \App\Http\Controllers\LedgersController::deleteEntry
 * @see app/Http/Controllers/LedgersController.php:641
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
export const deleteEntry = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteEntry.url(args, options),
    method: 'delete',
})

deleteEntry.definition = {
    methods: ["delete"],
    url: '/api/ledgers/{id}/entries/{entryIndex}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\LedgersController::deleteEntry
 * @see app/Http/Controllers/LedgersController.php:641
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
deleteEntry.url = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions) => {
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                    entryIndex: args[1],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                                entryIndex: args.entryIndex,
                }

    return deleteEntry.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace('{entryIndex}', parsedArgs.entryIndex.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::deleteEntry
 * @see app/Http/Controllers/LedgersController.php:641
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
deleteEntry.delete = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteEntry.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\LedgersController::deleteEntry
 * @see app/Http/Controllers/LedgersController.php:641
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
    const deleteEntryForm = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deleteEntry.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\LedgersController::deleteEntry
 * @see app/Http/Controllers/LedgersController.php:641
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
        deleteEntryForm.delete = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deleteEntry.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deleteEntry.form = deleteEntryForm
/**
* @see \App\Http\Controllers\LedgersController::exportFields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
export const exportFields = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportFields.url(args, options),
    method: 'get',
})

exportFields.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/export/fields',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::exportFields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
exportFields.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return exportFields.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::exportFields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
exportFields.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportFields.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::exportFields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
exportFields.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportFields.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::exportFields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
    const exportFieldsForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: exportFields.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::exportFields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
        exportFieldsForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportFields.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::exportFields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
        exportFieldsForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportFields.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    exportFields.form = exportFieldsForm
/**
* @see \App\Http\Controllers\LedgersController::exportEntries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
export const exportEntries = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportEntries.url(args, options),
    method: 'get',
})

exportEntries.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/export/entries',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::exportEntries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
exportEntries.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return exportEntries.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::exportEntries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
exportEntries.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportEntries.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::exportEntries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
exportEntries.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportEntries.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::exportEntries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
    const exportEntriesForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: exportEntries.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::exportEntries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
        exportEntriesForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportEntries.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::exportEntries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
        exportEntriesForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportEntries.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    exportEntries.form = exportEntriesForm
/**
* @see \App\Http\Controllers\LedgersController::exportFullJson
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
export const exportFullJson = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportFullJson.url(args, options),
    method: 'get',
})

exportFullJson.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/export/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::exportFullJson
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
exportFullJson.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return exportFullJson.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::exportFullJson
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
exportFullJson.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportFullJson.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::exportFullJson
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
exportFullJson.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportFullJson.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::exportFullJson
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
    const exportFullJsonForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: exportFullJson.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::exportFullJson
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
        exportFullJsonForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportFullJson.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::exportFullJson
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
        exportFullJsonForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportFullJson.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    exportFullJson.form = exportFullJsonForm
/**
* @see \App\Http\Controllers\LedgersController::exportAllLedgers
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
export const exportAllLedgers = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportAllLedgers.url(options),
    method: 'get',
})

exportAllLedgers.definition = {
    methods: ["get","head"],
    url: '/api/ledgers-export/all',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::exportAllLedgers
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
exportAllLedgers.url = (options?: RouteQueryOptions) => {
    return exportAllLedgers.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::exportAllLedgers
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
exportAllLedgers.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportAllLedgers.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::exportAllLedgers
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
exportAllLedgers.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportAllLedgers.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::exportAllLedgers
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
    const exportAllLedgersForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: exportAllLedgers.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::exportAllLedgers
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
        exportAllLedgersForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportAllLedgers.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::exportAllLedgers
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
        exportAllLedgersForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportAllLedgers.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    exportAllLedgers.form = exportAllLedgersForm
const LedgersController = { index, all, alimonyReport, alimonyReportData, categoryView, viewLedger, getEntriesCount, getWeaponsBanCounts, getEntries, getLedgerDefinition, getEntry, storeEntry, updateEntry, deleteEntry, exportFields, exportEntries, exportFullJson, exportAllLedgers }

export default LedgersController