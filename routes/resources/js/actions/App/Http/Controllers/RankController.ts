import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\RankController::index
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/rank-overview',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RankController::index
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::index
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\RankController::index
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\RankController::index
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\RankController::index
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\RankController::index
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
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
* @see \App\Http\Controllers\RankController::rank_store
 * @see app/Http/Controllers/RankController.php:34
 * @route '/rank-store'
 */
export const rank_store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rank_store.url(options),
    method: 'post',
})

rank_store.definition = {
    methods: ["post"],
    url: '/rank-store',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RankController::rank_store
 * @see app/Http/Controllers/RankController.php:34
 * @route '/rank-store'
 */
rank_store.url = (options?: RouteQueryOptions) => {
    return rank_store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::rank_store
 * @see app/Http/Controllers/RankController.php:34
 * @route '/rank-store'
 */
rank_store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rank_store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\RankController::rank_store
 * @see app/Http/Controllers/RankController.php:34
 * @route '/rank-store'
 */
    const rank_storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: rank_store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RankController::rank_store
 * @see app/Http/Controllers/RankController.php:34
 * @route '/rank-store'
 */
        rank_storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: rank_store.url(options),
            method: 'post',
        })
    
    rank_store.form = rank_storeForm
/**
* @see \App\Http\Controllers\RankController::rank_force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
export const rank_force = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: rank_force.url(args, options),
    method: 'get',
})

rank_force.definition = {
    methods: ["get","head"],
    url: '/rank-force/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RankController::rank_force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
rank_force.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return rank_force.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::rank_force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
rank_force.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: rank_force.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\RankController::rank_force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
rank_force.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: rank_force.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\RankController::rank_force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
    const rank_forceForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: rank_force.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\RankController::rank_force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
        rank_forceForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: rank_force.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\RankController::rank_force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
        rank_forceForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: rank_force.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    rank_force.form = rank_forceForm
/**
* @see \App\Http\Controllers\RankController::update_category
 * @see app/Http/Controllers/RankController.php:86
 * @route '/rank-category/{id}'
 */
export const update_category = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update_category.url(args, options),
    method: 'post',
})

update_category.definition = {
    methods: ["post"],
    url: '/rank-category/{id}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RankController::update_category
 * @see app/Http/Controllers/RankController.php:86
 * @route '/rank-category/{id}'
 */
update_category.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return update_category.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::update_category
 * @see app/Http/Controllers/RankController.php:86
 * @route '/rank-category/{id}'
 */
update_category.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update_category.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\RankController::update_category
 * @see app/Http/Controllers/RankController.php:86
 * @route '/rank-category/{id}'
 */
    const update_categoryForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update_category.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RankController::update_category
 * @see app/Http/Controllers/RankController.php:86
 * @route '/rank-category/{id}'
 */
        update_categoryForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update_category.url(args, options),
            method: 'post',
        })
    
    update_category.form = update_categoryForm
/**
* @see \App\Http\Controllers\RankController::rank_update
 * @see app/Http/Controllers/RankController.php:99
 * @route '/rank-update/{id}'
 */
export const rank_update = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rank_update.url(args, options),
    method: 'post',
})

rank_update.definition = {
    methods: ["post"],
    url: '/rank-update/{id}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RankController::rank_update
 * @see app/Http/Controllers/RankController.php:99
 * @route '/rank-update/{id}'
 */
rank_update.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return rank_update.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::rank_update
 * @see app/Http/Controllers/RankController.php:99
 * @route '/rank-update/{id}'
 */
rank_update.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rank_update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\RankController::rank_update
 * @see app/Http/Controllers/RankController.php:99
 * @route '/rank-update/{id}'
 */
    const rank_updateForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: rank_update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RankController::rank_update
 * @see app/Http/Controllers/RankController.php:99
 * @route '/rank-update/{id}'
 */
        rank_updateForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: rank_update.url(args, options),
            method: 'post',
        })
    
    rank_update.form = rank_updateForm
/**
* @see \App\Http\Controllers\RankController::rank_destroy
 * @see app/Http/Controllers/RankController.php:137
 * @route '/rank-destroy/{id}'
 */
export const rank_destroy = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: rank_destroy.url(args, options),
    method: 'delete',
})

rank_destroy.definition = {
    methods: ["delete"],
    url: '/rank-destroy/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\RankController::rank_destroy
 * @see app/Http/Controllers/RankController.php:137
 * @route '/rank-destroy/{id}'
 */
rank_destroy.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return rank_destroy.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::rank_destroy
 * @see app/Http/Controllers/RankController.php:137
 * @route '/rank-destroy/{id}'
 */
rank_destroy.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: rank_destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\RankController::rank_destroy
 * @see app/Http/Controllers/RankController.php:137
 * @route '/rank-destroy/{id}'
 */
    const rank_destroyForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: rank_destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RankController::rank_destroy
 * @see app/Http/Controllers/RankController.php:137
 * @route '/rank-destroy/{id}'
 */
        rank_destroyForm.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: rank_destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    rank_destroy.form = rank_destroyForm
const RankController = { index, rank_store, rank_force, update_category, rank_update, rank_destroy }

export default RankController