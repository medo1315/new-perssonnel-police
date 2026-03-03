import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ActivityLogController::index
 * @see app/Http/Controllers/ActivityLogController.php:73
 * @route '/activity-log'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/activity-log',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ActivityLogController::index
 * @see app/Http/Controllers/ActivityLogController.php:73
 * @route '/activity-log'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ActivityLogController::index
 * @see app/Http/Controllers/ActivityLogController.php:73
 * @route '/activity-log'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ActivityLogController::index
 * @see app/Http/Controllers/ActivityLogController.php:73
 * @route '/activity-log'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ActivityLogController::index
 * @see app/Http/Controllers/ActivityLogController.php:73
 * @route '/activity-log'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ActivityLogController::index
 * @see app/Http/Controllers/ActivityLogController.php:73
 * @route '/activity-log'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ActivityLogController::index
 * @see app/Http/Controllers/ActivityLogController.php:73
 * @route '/activity-log'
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
* @see \App\Http\Controllers\ActivityLogController::list
 * @see app/Http/Controllers/ActivityLogController.php:81
 * @route '/activity-log/list'
 */
export const list = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: list.url(options),
    method: 'get',
})

list.definition = {
    methods: ["get","head"],
    url: '/activity-log/list',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ActivityLogController::list
 * @see app/Http/Controllers/ActivityLogController.php:81
 * @route '/activity-log/list'
 */
list.url = (options?: RouteQueryOptions) => {
    return list.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ActivityLogController::list
 * @see app/Http/Controllers/ActivityLogController.php:81
 * @route '/activity-log/list'
 */
list.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: list.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ActivityLogController::list
 * @see app/Http/Controllers/ActivityLogController.php:81
 * @route '/activity-log/list'
 */
list.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: list.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ActivityLogController::list
 * @see app/Http/Controllers/ActivityLogController.php:81
 * @route '/activity-log/list'
 */
    const listForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: list.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ActivityLogController::list
 * @see app/Http/Controllers/ActivityLogController.php:81
 * @route '/activity-log/list'
 */
        listForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: list.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ActivityLogController::list
 * @see app/Http/Controllers/ActivityLogController.php:81
 * @route '/activity-log/list'
 */
        listForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: list.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    list.form = listForm
/**
* @see \App\Http\Controllers\ActivityLogController::getLogNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
export const getLogNames = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getLogNames.url(options),
    method: 'get',
})

getLogNames.definition = {
    methods: ["get","head"],
    url: '/activity-log/log-names',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ActivityLogController::getLogNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
getLogNames.url = (options?: RouteQueryOptions) => {
    return getLogNames.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ActivityLogController::getLogNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
getLogNames.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getLogNames.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ActivityLogController::getLogNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
getLogNames.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getLogNames.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ActivityLogController::getLogNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
    const getLogNamesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getLogNames.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ActivityLogController::getLogNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
        getLogNamesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getLogNames.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ActivityLogController::getLogNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
        getLogNamesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getLogNames.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getLogNames.form = getLogNamesForm
/**
* @see \App\Http\Controllers\ActivityLogController::getEventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
export const getEventTypes = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getEventTypes.url(options),
    method: 'get',
})

getEventTypes.definition = {
    methods: ["get","head"],
    url: '/activity-log/event-types',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ActivityLogController::getEventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
getEventTypes.url = (options?: RouteQueryOptions) => {
    return getEventTypes.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ActivityLogController::getEventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
getEventTypes.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getEventTypes.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ActivityLogController::getEventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
getEventTypes.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getEventTypes.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ActivityLogController::getEventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
    const getEventTypesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getEventTypes.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ActivityLogController::getEventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
        getEventTypesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getEventTypes.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ActivityLogController::getEventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
        getEventTypesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getEventTypes.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getEventTypes.form = getEventTypesForm
/**
* @see \App\Http\Controllers\ActivityLogController::getSubjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
export const getSubjectTypes = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getSubjectTypes.url(options),
    method: 'get',
})

getSubjectTypes.definition = {
    methods: ["get","head"],
    url: '/activity-log/subject-types',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ActivityLogController::getSubjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
getSubjectTypes.url = (options?: RouteQueryOptions) => {
    return getSubjectTypes.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ActivityLogController::getSubjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
getSubjectTypes.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getSubjectTypes.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ActivityLogController::getSubjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
getSubjectTypes.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getSubjectTypes.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ActivityLogController::getSubjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
    const getSubjectTypesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getSubjectTypes.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ActivityLogController::getSubjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
        getSubjectTypesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getSubjectTypes.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ActivityLogController::getSubjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
        getSubjectTypesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getSubjectTypes.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getSubjectTypes.form = getSubjectTypesForm
const ActivityLogController = { index, list, getLogNames, getEventTypes, getSubjectTypes }

export default ActivityLogController