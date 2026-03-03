import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\CourseTypeController::index
 * @see app/Http/Controllers/CourseTypeController.php:10
 * @route '/api/course-types'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/api/course-types',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\CourseTypeController::index
 * @see app/Http/Controllers/CourseTypeController.php:10
 * @route '/api/course-types'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CourseTypeController::index
 * @see app/Http/Controllers/CourseTypeController.php:10
 * @route '/api/course-types'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\CourseTypeController::index
 * @see app/Http/Controllers/CourseTypeController.php:10
 * @route '/api/course-types'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\CourseTypeController::index
 * @see app/Http/Controllers/CourseTypeController.php:10
 * @route '/api/course-types'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\CourseTypeController::index
 * @see app/Http/Controllers/CourseTypeController.php:10
 * @route '/api/course-types'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\CourseTypeController::index
 * @see app/Http/Controllers/CourseTypeController.php:10
 * @route '/api/course-types'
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
* @see \App\Http\Controllers\CourseTypeController::store
 * @see app/Http/Controllers/CourseTypeController.php:15
 * @route '/api/course-types'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/api/course-types',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\CourseTypeController::store
 * @see app/Http/Controllers/CourseTypeController.php:15
 * @route '/api/course-types'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\CourseTypeController::store
 * @see app/Http/Controllers/CourseTypeController.php:15
 * @route '/api/course-types'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\CourseTypeController::store
 * @see app/Http/Controllers/CourseTypeController.php:15
 * @route '/api/course-types'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CourseTypeController::store
 * @see app/Http/Controllers/CourseTypeController.php:15
 * @route '/api/course-types'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\CourseTypeController::update
 * @see app/Http/Controllers/CourseTypeController.php:27
 * @route '/api/course-types/{courseType}'
 */
export const update = (args: { courseType: number | { id: number } } | [courseType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/api/course-types/{courseType}',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\CourseTypeController::update
 * @see app/Http/Controllers/CourseTypeController.php:27
 * @route '/api/course-types/{courseType}'
 */
update.url = (args: { courseType: number | { id: number } } | [courseType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { courseType: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { courseType: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    courseType: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        courseType: typeof args.courseType === 'object'
                ? args.courseType.id
                : args.courseType,
                }

    return update.definition.url
            .replace('{courseType}', parsedArgs.courseType.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CourseTypeController::update
 * @see app/Http/Controllers/CourseTypeController.php:27
 * @route '/api/course-types/{courseType}'
 */
update.patch = (args: { courseType: number | { id: number } } | [courseType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(args, options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\CourseTypeController::update
 * @see app/Http/Controllers/CourseTypeController.php:27
 * @route '/api/course-types/{courseType}'
 */
    const updateForm = (args: { courseType: number | { id: number } } | [courseType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CourseTypeController::update
 * @see app/Http/Controllers/CourseTypeController.php:27
 * @route '/api/course-types/{courseType}'
 */
        updateForm.patch = (args: { courseType: number | { id: number } } | [courseType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\CourseTypeController::destroy
 * @see app/Http/Controllers/CourseTypeController.php:39
 * @route '/api/course-types/{courseType}'
 */
export const destroy = (args: { courseType: number | { id: number } } | [courseType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/api/course-types/{courseType}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\CourseTypeController::destroy
 * @see app/Http/Controllers/CourseTypeController.php:39
 * @route '/api/course-types/{courseType}'
 */
destroy.url = (args: { courseType: number | { id: number } } | [courseType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { courseType: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { courseType: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    courseType: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        courseType: typeof args.courseType === 'object'
                ? args.courseType.id
                : args.courseType,
                }

    return destroy.definition.url
            .replace('{courseType}', parsedArgs.courseType.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\CourseTypeController::destroy
 * @see app/Http/Controllers/CourseTypeController.php:39
 * @route '/api/course-types/{courseType}'
 */
destroy.delete = (args: { courseType: number | { id: number } } | [courseType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\CourseTypeController::destroy
 * @see app/Http/Controllers/CourseTypeController.php:39
 * @route '/api/course-types/{courseType}'
 */
    const destroyForm = (args: { courseType: number | { id: number } } | [courseType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\CourseTypeController::destroy
 * @see app/Http/Controllers/CourseTypeController.php:39
 * @route '/api/course-types/{courseType}'
 */
        destroyForm.delete = (args: { courseType: number | { id: number } } | [courseType: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const courseTypes = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
}

export default courseTypes