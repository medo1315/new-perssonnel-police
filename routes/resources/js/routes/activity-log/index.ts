import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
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
* @see \App\Http\Controllers\ActivityLogController::logNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
export const logNames = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: logNames.url(options),
    method: 'get',
})

logNames.definition = {
    methods: ["get","head"],
    url: '/activity-log/log-names',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ActivityLogController::logNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
logNames.url = (options?: RouteQueryOptions) => {
    return logNames.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ActivityLogController::logNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
logNames.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: logNames.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ActivityLogController::logNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
logNames.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: logNames.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ActivityLogController::logNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
    const logNamesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: logNames.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ActivityLogController::logNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
        logNamesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: logNames.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ActivityLogController::logNames
 * @see app/Http/Controllers/ActivityLogController.php:163
 * @route '/activity-log/log-names'
 */
        logNamesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: logNames.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    logNames.form = logNamesForm
/**
* @see \App\Http\Controllers\ActivityLogController::eventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
export const eventTypes = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: eventTypes.url(options),
    method: 'get',
})

eventTypes.definition = {
    methods: ["get","head"],
    url: '/activity-log/event-types',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ActivityLogController::eventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
eventTypes.url = (options?: RouteQueryOptions) => {
    return eventTypes.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ActivityLogController::eventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
eventTypes.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: eventTypes.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ActivityLogController::eventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
eventTypes.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: eventTypes.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ActivityLogController::eventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
    const eventTypesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: eventTypes.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ActivityLogController::eventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
        eventTypesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: eventTypes.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ActivityLogController::eventTypes
 * @see app/Http/Controllers/ActivityLogController.php:176
 * @route '/activity-log/event-types'
 */
        eventTypesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: eventTypes.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    eventTypes.form = eventTypesForm
/**
* @see \App\Http\Controllers\ActivityLogController::subjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
export const subjectTypes = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: subjectTypes.url(options),
    method: 'get',
})

subjectTypes.definition = {
    methods: ["get","head"],
    url: '/activity-log/subject-types',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\ActivityLogController::subjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
subjectTypes.url = (options?: RouteQueryOptions) => {
    return subjectTypes.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ActivityLogController::subjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
subjectTypes.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: subjectTypes.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\ActivityLogController::subjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
subjectTypes.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: subjectTypes.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\ActivityLogController::subjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
    const subjectTypesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: subjectTypes.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\ActivityLogController::subjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
        subjectTypesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: subjectTypes.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\ActivityLogController::subjectTypes
 * @see app/Http/Controllers/ActivityLogController.php:197
 * @route '/activity-log/subject-types'
 */
        subjectTypesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: subjectTypes.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    subjectTypes.form = subjectTypesForm
const activityLog = {
    index: Object.assign(index, index),
list: Object.assign(list, list),
logNames: Object.assign(logNames, logNames),
eventTypes: Object.assign(eventTypes, eventTypes),
subjectTypes: Object.assign(subjectTypes, subjectTypes),
}

export default activityLog