import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import entries from './entries'
import exportMethod from './export'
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
* @see \App\Http\Controllers\LedgersController::category
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
export const category = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: category.url(args, options),
    method: 'get',
})

category.definition = {
    methods: ["get","head"],
    url: '/ledgers/category/{category}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::category
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
category.url = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return category.definition.url
            .replace('{category}', parsedArgs.category.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::category
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
category.get = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: category.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::category
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
category.head = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: category.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::category
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
    const categoryForm = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: category.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::category
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
        categoryForm.get = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: category.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::category
 * @see app/Http/Controllers/LedgersController.php:67
 * @route '/ledgers/category/{category}'
 */
        categoryForm.head = (args: { category: string | number } | [category: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: category.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    category.form = categoryForm
/**
* @see \App\Http\Controllers\LedgersController::view
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
export const view = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: view.url(args, options),
    method: 'get',
})

view.definition = {
    methods: ["get","head"],
    url: '/ledgers/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::view
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
view.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return view.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::view
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
view.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: view.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::view
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
view.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: view.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::view
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
    const viewForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: view.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::view
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
        viewForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: view.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::view
 * @see app/Http/Controllers/LedgersController.php:49
 * @route '/ledgers/{id}'
 */
        viewForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: view.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    view.form = viewForm
/**
* @see \App\Http\Controllers\LedgersController::weaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
export const weaponsBanCounts = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: weaponsBanCounts.url(args, options),
    method: 'get',
})

weaponsBanCounts.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/weapons-ban-counts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::weaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
weaponsBanCounts.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return weaponsBanCounts.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::weaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
weaponsBanCounts.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: weaponsBanCounts.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::weaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
weaponsBanCounts.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: weaponsBanCounts.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::weaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
    const weaponsBanCountsForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: weaponsBanCounts.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::weaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
        weaponsBanCountsForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: weaponsBanCounts.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::weaponsBanCounts
 * @see app/Http/Controllers/LedgersController.php:101
 * @route '/api/ledgers/{id}/weapons-ban-counts'
 */
        weaponsBanCountsForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: weaponsBanCounts.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    weaponsBanCounts.form = weaponsBanCountsForm
/**
* @see \App\Http\Controllers\LedgersController::definition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
export const definition = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: definition.url(args, options),
    method: 'get',
})

definition.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/definition',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::definition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
definition.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return definition.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::definition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
definition.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: definition.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::definition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
definition.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: definition.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::definition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
    const definitionForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: definition.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::definition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
        definitionForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: definition.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::definition
 * @see app/Http/Controllers/LedgersController.php:888
 * @route '/api/ledgers/{id}/definition'
 */
        definitionForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: definition.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    definition.form = definitionForm
const ledgers = {
    index: Object.assign(index, index),
all: Object.assign(all, all),
alimonyReport: Object.assign(alimonyReport, alimonyReport),
alimonyReportData: Object.assign(alimonyReportData, alimonyReportData),
category: Object.assign(category, category),
view: Object.assign(view, view),
entries: Object.assign(entries, entries),
weaponsBanCounts: Object.assign(weaponsBanCounts, weaponsBanCounts),
definition: Object.assign(definition, definition),
export: Object.assign(exportMethod, exportMethod),
}

export default ledgers