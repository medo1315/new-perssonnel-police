import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
export const add = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: add.url(options),
    method: 'get',
})

add.definition = {
    methods: ["get","head"],
    url: '/add-person',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
add.url = (options?: RouteQueryOptions) => {
    return add.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
add.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: add.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
add.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: add.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
    const addForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: add.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
        addForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: add.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
        addForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: add.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    add.form = addForm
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
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/personnel',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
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
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
export const all = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: all.url(options),
    method: 'get',
})

all.definition = {
    methods: ["get","head"],
    url: '/personnel/all',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
all.url = (options?: RouteQueryOptions) => {
    return all.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
all.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: all.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
all.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: all.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
    const allForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: all.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
        allForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: all.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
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
* @see \App\Http\Controllers\PersonController::getPersonLedgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
export const getPersonLedgerEntries = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getPersonLedgerEntries.url(args, options),
    method: 'get',
})

getPersonLedgerEntries.definition = {
    methods: ["get","head"],
    url: '/api/personnel/{id}/ledger-entries',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::getPersonLedgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
getPersonLedgerEntries.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return getPersonLedgerEntries.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::getPersonLedgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
getPersonLedgerEntries.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getPersonLedgerEntries.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::getPersonLedgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
getPersonLedgerEntries.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getPersonLedgerEntries.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::getPersonLedgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
    const getPersonLedgerEntriesForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getPersonLedgerEntries.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::getPersonLedgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
        getPersonLedgerEntriesForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getPersonLedgerEntries.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::getPersonLedgerEntries
 * @see app/Http/Controllers/PersonController.php:780
 * @route '/api/personnel/{id}/ledger-entries'
 */
        getPersonLedgerEntriesForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getPersonLedgerEntries.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getPersonLedgerEntries.form = getPersonLedgerEntriesForm
/**
* @see \App\Http\Controllers\PersonController::getPersonRecords
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
export const getPersonRecords = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getPersonRecords.url(args, options),
    method: 'get',
})

getPersonRecords.definition = {
    methods: ["get","head"],
    url: '/api/personnel/{id}/records',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::getPersonRecords
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
getPersonRecords.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return getPersonRecords.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::getPersonRecords
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
getPersonRecords.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getPersonRecords.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::getPersonRecords
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
getPersonRecords.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getPersonRecords.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::getPersonRecords
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
    const getPersonRecordsForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getPersonRecords.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::getPersonRecords
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
        getPersonRecordsForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getPersonRecords.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::getPersonRecords
 * @see app/Http/Controllers/PersonController.php:917
 * @route '/api/personnel/{id}/records'
 */
        getPersonRecordsForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getPersonRecords.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getPersonRecords.form = getPersonRecordsForm
/**
* @see \App\Http\Controllers\PersonController::getPersonRecordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
export const getPersonRecordCounts = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getPersonRecordCounts.url(args, options),
    method: 'get',
})

getPersonRecordCounts.definition = {
    methods: ["get","head"],
    url: '/api/personnel/{id}/record-counts',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::getPersonRecordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
getPersonRecordCounts.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return getPersonRecordCounts.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::getPersonRecordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
getPersonRecordCounts.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getPersonRecordCounts.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::getPersonRecordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
getPersonRecordCounts.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getPersonRecordCounts.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::getPersonRecordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
    const getPersonRecordCountsForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getPersonRecordCounts.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::getPersonRecordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
        getPersonRecordCountsForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getPersonRecordCounts.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::getPersonRecordCounts
 * @see app/Http/Controllers/PersonController.php:956
 * @route '/api/personnel/{id}/record-counts'
 */
        getPersonRecordCountsForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getPersonRecordCounts.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getPersonRecordCounts.form = getPersonRecordCountsForm
/**
* @see \App\Http\Controllers\PersonController::getCulturalParadeParticipation
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
export const getCulturalParadeParticipation = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getCulturalParadeParticipation.url(args, options),
    method: 'get',
})

getCulturalParadeParticipation.definition = {
    methods: ["get","head"],
    url: '/api/personnel/{id}/cultural-parade',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::getCulturalParadeParticipation
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
getCulturalParadeParticipation.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return getCulturalParadeParticipation.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::getCulturalParadeParticipation
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
getCulturalParadeParticipation.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getCulturalParadeParticipation.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::getCulturalParadeParticipation
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
getCulturalParadeParticipation.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getCulturalParadeParticipation.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::getCulturalParadeParticipation
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
    const getCulturalParadeParticipationForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getCulturalParadeParticipation.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::getCulturalParadeParticipation
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
        getCulturalParadeParticipationForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getCulturalParadeParticipation.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::getCulturalParadeParticipation
 * @see app/Http/Controllers/PersonController.php:1095
 * @route '/api/personnel/{id}/cultural-parade'
 */
        getCulturalParadeParticipationForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getCulturalParadeParticipation.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getCulturalParadeParticipation.form = getCulturalParadeParticipationForm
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
* @see \App\Http\Controllers\PersonController::getAttachmentContent
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
export const getAttachmentContent = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getAttachmentContent.url(args, options),
    method: 'get',
})

getAttachmentContent.definition = {
    methods: ["get","head"],
    url: '/personnel/attachment/{id}/content',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::getAttachmentContent
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
getAttachmentContent.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return getAttachmentContent.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::getAttachmentContent
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
getAttachmentContent.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getAttachmentContent.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::getAttachmentContent
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
getAttachmentContent.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getAttachmentContent.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::getAttachmentContent
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
    const getAttachmentContentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getAttachmentContent.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::getAttachmentContent
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
        getAttachmentContentForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getAttachmentContent.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::getAttachmentContent
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
        getAttachmentContentForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getAttachmentContent.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getAttachmentContent.form = getAttachmentContentForm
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
const PersonController = { add, store, index, all, search, exportPdf, exportCustomPdf, view, show, getPersonLedgerEntries, getPersonRecords, getPersonRecordCounts, getCulturalParadeParticipation, ledgersReport, recordsReport, profileReport, getAttachmentContent, edit, update, destroy }

export default PersonController