import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\LedgersController::count
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
export const count = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: count.url(args, options),
    method: 'get',
})

count.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/entries/count',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::count
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
count.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return count.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::count
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
count.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: count.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::count
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
count.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: count.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::count
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
    const countForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: count.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::count
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
        countForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: count.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::count
 * @see app/Http/Controllers/LedgersController.php:135
 * @route '/api/ledgers/{id}/entries/count'
 */
        countForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: count.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    count.form = countForm
/**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
export const index = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/entries',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
index.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return index.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
index.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
index.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
    const indexForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
        indexForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::index
 * @see app/Http/Controllers/LedgersController.php:185
 * @route '/api/ledgers/{id}/entries'
 */
        indexForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\LedgersController::show
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
export const show = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/entries/{entryId}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::show
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
show.url = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions) => {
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

    return show.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace('{entryId}', parsedArgs.entryId.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::show
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
show.get = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::show
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
show.head = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::show
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
    const showForm = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::show
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
        showForm.get = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::show
 * @see app/Http/Controllers/LedgersController.php:363
 * @route '/api/ledgers/{id}/entries/{entryId}'
 */
        showForm.head = (args: { id: string | number, entryId: string | number } | [id: string | number, entryId: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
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
* @see \App\Http\Controllers\LedgersController::store
 * @see app/Http/Controllers/LedgersController.php:437
 * @route '/api/ledgers/{id}/entries'
 */
export const store = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/ledgers/{id}/entries',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\LedgersController::store
 * @see app/Http/Controllers/LedgersController.php:437
 * @route '/api/ledgers/{id}/entries'
 */
store.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return store.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::store
 * @see app/Http/Controllers/LedgersController.php:437
 * @route '/api/ledgers/{id}/entries'
 */
store.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\LedgersController::store
 * @see app/Http/Controllers/LedgersController.php:437
 * @route '/api/ledgers/{id}/entries'
 */
    const storeForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\LedgersController::store
 * @see app/Http/Controllers/LedgersController.php:437
 * @route '/api/ledgers/{id}/entries'
 */
        storeForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(args, options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\LedgersController::update
 * @see app/Http/Controllers/LedgersController.php:536
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
export const update = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/api/ledgers/{id}/entries/{entryIndex}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\LedgersController::update
 * @see app/Http/Controllers/LedgersController.php:536
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
update.url = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions) => {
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

    return update.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace('{entryIndex}', parsedArgs.entryIndex.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::update
 * @see app/Http/Controllers/LedgersController.php:536
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
update.put = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\LedgersController::update
 * @see app/Http/Controllers/LedgersController.php:536
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
    const updateForm = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\LedgersController::update
 * @see app/Http/Controllers/LedgersController.php:536
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
        updateForm.put = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\LedgersController::deleteMethod
 * @see app/Http/Controllers/LedgersController.php:641
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
export const deleteMethod = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

deleteMethod.definition = {
    methods: ["delete"],
    url: '/api/ledgers/{id}/entries/{entryIndex}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\LedgersController::deleteMethod
 * @see app/Http/Controllers/LedgersController.php:641
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
deleteMethod.url = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions) => {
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

    return deleteMethod.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace('{entryIndex}', parsedArgs.entryIndex.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::deleteMethod
 * @see app/Http/Controllers/LedgersController.php:641
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
deleteMethod.delete = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteMethod.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\LedgersController::deleteMethod
 * @see app/Http/Controllers/LedgersController.php:641
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
    const deleteMethodForm = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deleteMethod.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\LedgersController::deleteMethod
 * @see app/Http/Controllers/LedgersController.php:641
 * @route '/api/ledgers/{id}/entries/{entryIndex}'
 */
        deleteMethodForm.delete = (args: { id: string | number, entryIndex: string | number } | [id: string | number, entryIndex: string | number ], options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deleteMethod.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deleteMethod.form = deleteMethodForm
const entries = {
    count: Object.assign(count, count),
index: Object.assign(index, index),
show: Object.assign(show, show),
store: Object.assign(store, store),
update: Object.assign(update, update),
delete: Object.assign(deleteMethod, deleteMethod),
}

export default entries