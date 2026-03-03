import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
import attachment from './attachment'
/**
* @see \App\Http\Controllers\PersonController::store
 * @see app/Http/Controllers/PersonController.php:372
 * @route '/personnel'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/personnel',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PersonController::store
 * @see app/Http/Controllers/PersonController.php:372
 * @route '/personnel'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::store
 * @see app/Http/Controllers/PersonController.php:372
 * @route '/personnel'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\PersonController::store
 * @see app/Http/Controllers/PersonController.php:372
 * @route '/personnel'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PersonController::store
 * @see app/Http/Controllers/PersonController.php:372
 * @route '/personnel'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\PersonController::search
 * @see app/Http/Controllers/PersonController.php:335
 * @route '/api/personnel'
 */
export const search = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})

search.definition = {
    methods: ["get","head"],
    url: '/api/personnel',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::search
 * @see app/Http/Controllers/PersonController.php:335
 * @route '/api/personnel'
 */
search.url = (options?: RouteQueryOptions) => {
    return search.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::search
 * @see app/Http/Controllers/PersonController.php:335
 * @route '/api/personnel'
 */
search.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: search.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::search
 * @see app/Http/Controllers/PersonController.php:335
 * @route '/api/personnel'
 */
search.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: search.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::search
 * @see app/Http/Controllers/PersonController.php:335
 * @route '/api/personnel'
 */
    const searchForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: search.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::search
 * @see app/Http/Controllers/PersonController.php:335
 * @route '/api/personnel'
 */
        searchForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: search.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::search
 * @see app/Http/Controllers/PersonController.php:335
 * @route '/api/personnel'
 */
        searchForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: search.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    search.form = searchForm
/**
* @see \App\Http\Controllers\PersonController::exportPdf
 * @see app/Http/Controllers/PersonController.php:985
 * @route '/personnel/export-pdf'
 */
export const exportPdf = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportPdf.url(options),
    method: 'get',
})

exportPdf.definition = {
    methods: ["get","head"],
    url: '/personnel/export-pdf',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::exportPdf
 * @see app/Http/Controllers/PersonController.php:985
 * @route '/personnel/export-pdf'
 */
exportPdf.url = (options?: RouteQueryOptions) => {
    return exportPdf.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::exportPdf
 * @see app/Http/Controllers/PersonController.php:985
 * @route '/personnel/export-pdf'
 */
exportPdf.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportPdf.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::exportPdf
 * @see app/Http/Controllers/PersonController.php:985
 * @route '/personnel/export-pdf'
 */
exportPdf.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportPdf.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::exportPdf
 * @see app/Http/Controllers/PersonController.php:985
 * @route '/personnel/export-pdf'
 */
    const exportPdfForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: exportPdf.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::exportPdf
 * @see app/Http/Controllers/PersonController.php:985
 * @route '/personnel/export-pdf'
 */
        exportPdfForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportPdf.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::exportPdf
 * @see app/Http/Controllers/PersonController.php:985
 * @route '/personnel/export-pdf'
 */
        exportPdfForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: exportPdf.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    exportPdf.form = exportPdfForm
/**
* @see \App\Http\Controllers\PersonController::exportCustomPdf
 * @see app/Http/Controllers/PersonController.php:1041
 * @route '/personnel/export-custom-pdf'
 */
export const exportCustomPdf = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: exportCustomPdf.url(options),
    method: 'post',
})

exportCustomPdf.definition = {
    methods: ["post"],
    url: '/personnel/export-custom-pdf',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PersonController::exportCustomPdf
 * @see app/Http/Controllers/PersonController.php:1041
 * @route '/personnel/export-custom-pdf'
 */
exportCustomPdf.url = (options?: RouteQueryOptions) => {
    return exportCustomPdf.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::exportCustomPdf
 * @see app/Http/Controllers/PersonController.php:1041
 * @route '/personnel/export-custom-pdf'
 */
exportCustomPdf.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: exportCustomPdf.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\PersonController::exportCustomPdf
 * @see app/Http/Controllers/PersonController.php:1041
 * @route '/personnel/export-custom-pdf'
 */
    const exportCustomPdfForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: exportCustomPdf.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PersonController::exportCustomPdf
 * @see app/Http/Controllers/PersonController.php:1041
 * @route '/personnel/export-custom-pdf'
 */
        exportCustomPdfForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: exportCustomPdf.url(options),
            method: 'post',
        })
    
    exportCustomPdf.form = exportCustomPdfForm
/**
* @see \App\Http\Controllers\PersonController::view
 * @see app/Http/Controllers/PersonController.php:408
 * @route '/personnel/view/{id}'
 */
export const view = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: view.url(args, options),
    method: 'get',
})

view.definition = {
    methods: ["get","head"],
    url: '/personnel/view/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::view
 * @see app/Http/Controllers/PersonController.php:408
 * @route '/personnel/view/{id}'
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
* @see \App\Http\Controllers\PersonController::view
 * @see app/Http/Controllers/PersonController.php:408
 * @route '/personnel/view/{id}'
 */
view.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: view.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::view
 * @see app/Http/Controllers/PersonController.php:408
 * @route '/personnel/view/{id}'
 */
view.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: view.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::view
 * @see app/Http/Controllers/PersonController.php:408
 * @route '/personnel/view/{id}'
 */
    const viewForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: view.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::view
 * @see app/Http/Controllers/PersonController.php:408
 * @route '/personnel/view/{id}'
 */
        viewForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: view.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::view
 * @see app/Http/Controllers/PersonController.php:408
 * @route '/personnel/view/{id}'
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
* @see \App\Http\Controllers\PersonController::show
 * @see app/Http/Controllers/PersonController.php:316
 * @route '/api/personnel/{id}'
 */
export const show = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/personnel/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::show
 * @see app/Http/Controllers/PersonController.php:316
 * @route '/api/personnel/{id}'
 */
show.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::show
 * @see app/Http/Controllers/PersonController.php:316
 * @route '/api/personnel/{id}'
 */
show.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::show
 * @see app/Http/Controllers/PersonController.php:316
 * @route '/api/personnel/{id}'
 */
show.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::show
 * @see app/Http/Controllers/PersonController.php:316
 * @route '/api/personnel/{id}'
 */
    const showForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::show
 * @see app/Http/Controllers/PersonController.php:316
 * @route '/api/personnel/{id}'
 */
        showForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::show
 * @see app/Http/Controllers/PersonController.php:316
 * @route '/api/personnel/{id}'
 */
        showForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
/**
* @see \App\Http\Controllers\PersonController::ledgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
export const ledgerEntries = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ledgerEntries.url(args, options),
    method: 'get',
})

ledgerEntries.definition = {
    methods: ["get","head"],
    url: '/api/personnel/{id}/ledger-entries',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::ledgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
ledgerEntries.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return ledgerEntries.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::ledgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
ledgerEntries.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ledgerEntries.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::ledgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
ledgerEntries.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ledgerEntries.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::ledgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
    const ledgerEntriesForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: ledgerEntries.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::ledgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
        ledgerEntriesForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: ledgerEntries.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::ledgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
        ledgerEntriesForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: ledgerEntries.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    ledgerEntries.form = ledgerEntriesForm
/**
* @see \App\Http\Controllers\PersonController::records
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
export const records = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: records.url(args, options),
    method: 'get',
})

records.definition = {
    methods: ["get","head"],
    url: '/api/personnel/{id}/records',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::records
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
records.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return records.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::records
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
records.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: records.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::records
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
records.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: records.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::records
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
    const recordsForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: records.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::records
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
        recordsForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: records.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::records
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
        recordsForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: records.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    records.form = recordsForm
/**
* @see \App\Http\Controllers\PersonController::recordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
export const recordCounts = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: recordCounts.url(args, options),
    method: 'get',
})

recordCounts.definition = {
    methods: ["get","head"],
    url: '/api/personnel/{id}/record-counts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::recordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
recordCounts.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return recordCounts.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::recordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
recordCounts.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: recordCounts.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::recordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
recordCounts.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: recordCounts.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::recordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
    const recordCountsForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: recordCounts.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::recordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
        recordCountsForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: recordCounts.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::recordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
        recordCountsForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: recordCounts.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    recordCounts.form = recordCountsForm
/**
* @see \App\Http\Controllers\PersonController::culturalParade
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
export const culturalParade = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: culturalParade.url(args, options),
    method: 'get',
})

culturalParade.definition = {
    methods: ["get","head"],
    url: '/api/personnel/{id}/cultural-parade',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::culturalParade
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
culturalParade.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return culturalParade.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::culturalParade
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
culturalParade.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: culturalParade.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::culturalParade
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
culturalParade.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: culturalParade.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::culturalParade
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
    const culturalParadeForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: culturalParade.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::culturalParade
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
        culturalParadeForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: culturalParade.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::culturalParade
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
        culturalParadeForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: culturalParade.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    culturalParade.form = culturalParadeForm
/**
* @see \App\Http\Controllers\PersonController::ledgersReport
 * @see app/Http/Controllers/PersonController.php:427
 * @route '/personnel/{id}/ledgers-report'
 */
export const ledgersReport = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ledgersReport.url(args, options),
    method: 'get',
})

ledgersReport.definition = {
    methods: ["get","head"],
    url: '/personnel/{id}/ledgers-report',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::ledgersReport
 * @see app/Http/Controllers/PersonController.php:427
 * @route '/personnel/{id}/ledgers-report'
 */
ledgersReport.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return ledgersReport.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::ledgersReport
 * @see app/Http/Controllers/PersonController.php:427
 * @route '/personnel/{id}/ledgers-report'
 */
ledgersReport.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: ledgersReport.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::ledgersReport
 * @see app/Http/Controllers/PersonController.php:427
 * @route '/personnel/{id}/ledgers-report'
 */
ledgersReport.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: ledgersReport.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::ledgersReport
 * @see app/Http/Controllers/PersonController.php:427
 * @route '/personnel/{id}/ledgers-report'
 */
    const ledgersReportForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: ledgersReport.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::ledgersReport
 * @see app/Http/Controllers/PersonController.php:427
 * @route '/personnel/{id}/ledgers-report'
 */
        ledgersReportForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: ledgersReport.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::ledgersReport
 * @see app/Http/Controllers/PersonController.php:427
 * @route '/personnel/{id}/ledgers-report'
 */
        ledgersReportForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: ledgersReport.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    ledgersReport.form = ledgersReportForm
/**
* @see \App\Http\Controllers\PersonController::recordsReport
 * @see app/Http/Controllers/PersonController.php:493
 * @route '/personnel/{id}/records-report'
 */
export const recordsReport = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: recordsReport.url(args, options),
    method: 'get',
})

recordsReport.definition = {
    methods: ["get","head"],
    url: '/personnel/{id}/records-report',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::recordsReport
 * @see app/Http/Controllers/PersonController.php:493
 * @route '/personnel/{id}/records-report'
 */
recordsReport.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return recordsReport.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::recordsReport
 * @see app/Http/Controllers/PersonController.php:493
 * @route '/personnel/{id}/records-report'
 */
recordsReport.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: recordsReport.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::recordsReport
 * @see app/Http/Controllers/PersonController.php:493
 * @route '/personnel/{id}/records-report'
 */
recordsReport.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: recordsReport.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::recordsReport
 * @see app/Http/Controllers/PersonController.php:493
 * @route '/personnel/{id}/records-report'
 */
    const recordsReportForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: recordsReport.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::recordsReport
 * @see app/Http/Controllers/PersonController.php:493
 * @route '/personnel/{id}/records-report'
 */
        recordsReportForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: recordsReport.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::recordsReport
 * @see app/Http/Controllers/PersonController.php:493
 * @route '/personnel/{id}/records-report'
 */
        recordsReportForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: recordsReport.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    recordsReport.form = recordsReportForm
/**
* @see \App\Http\Controllers\PersonController::profileReport
 * @see app/Http/Controllers/PersonController.php:536
 * @route '/personnel/{id}/profile-report'
 */
export const profileReport = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: profileReport.url(args, options),
    method: 'get',
})

profileReport.definition = {
    methods: ["get","head"],
    url: '/personnel/{id}/profile-report',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::profileReport
 * @see app/Http/Controllers/PersonController.php:536
 * @route '/personnel/{id}/profile-report'
 */
profileReport.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return profileReport.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::profileReport
 * @see app/Http/Controllers/PersonController.php:536
 * @route '/personnel/{id}/profile-report'
 */
profileReport.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: profileReport.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::profileReport
 * @see app/Http/Controllers/PersonController.php:536
 * @route '/personnel/{id}/profile-report'
 */
profileReport.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: profileReport.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::profileReport
 * @see app/Http/Controllers/PersonController.php:536
 * @route '/personnel/{id}/profile-report'
 */
    const profileReportForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: profileReport.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::profileReport
 * @see app/Http/Controllers/PersonController.php:536
 * @route '/personnel/{id}/profile-report'
 */
        profileReportForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: profileReport.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::profileReport
 * @see app/Http/Controllers/PersonController.php:536
 * @route '/personnel/{id}/profile-report'
 */
        profileReportForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: profileReport.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    profileReport.form = profileReportForm
/**
* @see \App\Http\Controllers\PersonController::edit
 * @see app/Http/Controllers/PersonController.php:602
 * @route '/personnel/edit/{id}'
 */
export const edit = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})

edit.definition = {
    methods: ["get","head"],
    url: '/personnel/edit/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::edit
 * @see app/Http/Controllers/PersonController.php:602
 * @route '/personnel/edit/{id}'
 */
edit.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return edit.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::edit
 * @see app/Http/Controllers/PersonController.php:602
 * @route '/personnel/edit/{id}'
 */
edit.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: edit.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::edit
 * @see app/Http/Controllers/PersonController.php:602
 * @route '/personnel/edit/{id}'
 */
edit.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: edit.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::edit
 * @see app/Http/Controllers/PersonController.php:602
 * @route '/personnel/edit/{id}'
 */
    const editForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: edit.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::edit
 * @see app/Http/Controllers/PersonController.php:602
 * @route '/personnel/edit/{id}'
 */
        editForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::edit
 * @see app/Http/Controllers/PersonController.php:602
 * @route '/personnel/edit/{id}'
 */
        editForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: edit.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    edit.form = editForm
/**
* @see \App\Http\Controllers\PersonController::update
 * @see app/Http/Controllers/PersonController.php:619
 * @route '/personnel/{id}'
 */
export const update = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/personnel/{id}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\PersonController::update
 * @see app/Http/Controllers/PersonController.php:619
 * @route '/personnel/{id}'
 */
update.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::update
 * @see app/Http/Controllers/PersonController.php:619
 * @route '/personnel/{id}'
 */
update.put = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\PersonController::update
 * @see app/Http/Controllers/PersonController.php:619
 * @route '/personnel/{id}'
 */
    const updateForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PersonController::update
 * @see app/Http/Controllers/PersonController.php:619
 * @route '/personnel/{id}'
 */
        updateForm.put = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\PersonController::destroy
 * @see app/Http/Controllers/PersonController.php:727
 * @route '/personnel/{id}'
 */
export const destroy = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/personnel/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\PersonController::destroy
 * @see app/Http/Controllers/PersonController.php:727
 * @route '/personnel/{id}'
 */
destroy.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return destroy.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::destroy
 * @see app/Http/Controllers/PersonController.php:727
 * @route '/personnel/{id}'
 */
destroy.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\PersonController::destroy
 * @see app/Http/Controllers/PersonController.php:727
 * @route '/personnel/{id}'
 */
    const destroyForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PersonController::destroy
 * @see app/Http/Controllers/PersonController.php:727
 * @route '/personnel/{id}'
 */
        destroyForm.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const personnel = {
    store: Object.assign(store, store),
search: Object.assign(search, search),
exportPdf: Object.assign(exportPdf, exportPdf),
exportCustomPdf: Object.assign(exportCustomPdf, exportCustomPdf),
view: Object.assign(view, view),
show: Object.assign(show, show),
ledgerEntries: Object.assign(ledgerEntries, ledgerEntries),
records: Object.assign(records, records),
recordCounts: Object.assign(recordCounts, recordCounts),
culturalParade: Object.assign(culturalParade, culturalParade),
ledgersReport: Object.assign(ledgersReport, ledgersReport),
recordsReport: Object.assign(recordsReport, recordsReport),
profileReport: Object.assign(profileReport, profileReport),
attachment: Object.assign(attachment, attachment),
edit: Object.assign(edit, edit),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
}

export default personnel