import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\TeamController::index
 * @see app/Http/Controllers/TeamController.php:25
 * @route '/teams'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/teams',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TeamController::index
 * @see app/Http/Controllers/TeamController.php:25
 * @route '/teams'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::index
 * @see app/Http/Controllers/TeamController.php:25
 * @route '/teams'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TeamController::index
 * @see app/Http/Controllers/TeamController.php:25
 * @route '/teams'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TeamController::index
 * @see app/Http/Controllers/TeamController.php:25
 * @route '/teams'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TeamController::index
 * @see app/Http/Controllers/TeamController.php:25
 * @route '/teams'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TeamController::index
 * @see app/Http/Controllers/TeamController.php:25
 * @route '/teams'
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
* @see \App\Http\Controllers\TeamController::report
 * @see app/Http/Controllers/TeamController.php:229
 * @route '/teams/report'
 */
export const report = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: report.url(options),
    method: 'get',
})

report.definition = {
    methods: ["get","head"],
    url: '/teams/report',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TeamController::report
 * @see app/Http/Controllers/TeamController.php:229
 * @route '/teams/report'
 */
report.url = (options?: RouteQueryOptions) => {
    return report.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::report
 * @see app/Http/Controllers/TeamController.php:229
 * @route '/teams/report'
 */
report.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: report.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TeamController::report
 * @see app/Http/Controllers/TeamController.php:229
 * @route '/teams/report'
 */
report.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: report.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TeamController::report
 * @see app/Http/Controllers/TeamController.php:229
 * @route '/teams/report'
 */
    const reportForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: report.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TeamController::report
 * @see app/Http/Controllers/TeamController.php:229
 * @route '/teams/report'
 */
        reportForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: report.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TeamController::report
 * @see app/Http/Controllers/TeamController.php:229
 * @route '/teams/report'
 */
        reportForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: report.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    report.form = reportForm
/**
* @see \App\Http\Controllers\TeamController::reportData
 * @see app/Http/Controllers/TeamController.php:236
 * @route '/api/teams/report-data'
 */
export const reportData = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reportData.url(options),
    method: 'get',
})

reportData.definition = {
    methods: ["get","head"],
    url: '/api/teams/report-data',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TeamController::reportData
 * @see app/Http/Controllers/TeamController.php:236
 * @route '/api/teams/report-data'
 */
reportData.url = (options?: RouteQueryOptions) => {
    return reportData.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::reportData
 * @see app/Http/Controllers/TeamController.php:236
 * @route '/api/teams/report-data'
 */
reportData.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reportData.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TeamController::reportData
 * @see app/Http/Controllers/TeamController.php:236
 * @route '/api/teams/report-data'
 */
reportData.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: reportData.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TeamController::reportData
 * @see app/Http/Controllers/TeamController.php:236
 * @route '/api/teams/report-data'
 */
    const reportDataForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: reportData.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TeamController::reportData
 * @see app/Http/Controllers/TeamController.php:236
 * @route '/api/teams/report-data'
 */
        reportDataForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: reportData.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TeamController::reportData
 * @see app/Http/Controllers/TeamController.php:236
 * @route '/api/teams/report-data'
 */
        reportDataForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: reportData.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    reportData.form = reportDataForm
/**
* @see \App\Http\Controllers\TeamController::data
 * @see app/Http/Controllers/TeamController.php:35
 * @route '/api/teams/data'
 */
export const data = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: data.url(options),
    method: 'get',
})

data.definition = {
    methods: ["get","head"],
    url: '/api/teams/data',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TeamController::data
 * @see app/Http/Controllers/TeamController.php:35
 * @route '/api/teams/data'
 */
data.url = (options?: RouteQueryOptions) => {
    return data.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::data
 * @see app/Http/Controllers/TeamController.php:35
 * @route '/api/teams/data'
 */
data.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: data.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TeamController::data
 * @see app/Http/Controllers/TeamController.php:35
 * @route '/api/teams/data'
 */
data.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: data.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TeamController::data
 * @see app/Http/Controllers/TeamController.php:35
 * @route '/api/teams/data'
 */
    const dataForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: data.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TeamController::data
 * @see app/Http/Controllers/TeamController.php:35
 * @route '/api/teams/data'
 */
        dataForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: data.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TeamController::data
 * @see app/Http/Controllers/TeamController.php:35
 * @route '/api/teams/data'
 */
        dataForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: data.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    data.form = dataForm
/**
* @see \App\Http\Controllers\TeamController::statistics
 * @see app/Http/Controllers/TeamController.php:55
 * @route '/api/teams/statistics'
 */
export const statistics = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: statistics.url(options),
    method: 'get',
})

statistics.definition = {
    methods: ["get","head"],
    url: '/api/teams/statistics',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TeamController::statistics
 * @see app/Http/Controllers/TeamController.php:55
 * @route '/api/teams/statistics'
 */
statistics.url = (options?: RouteQueryOptions) => {
    return statistics.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::statistics
 * @see app/Http/Controllers/TeamController.php:55
 * @route '/api/teams/statistics'
 */
statistics.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: statistics.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TeamController::statistics
 * @see app/Http/Controllers/TeamController.php:55
 * @route '/api/teams/statistics'
 */
statistics.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: statistics.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TeamController::statistics
 * @see app/Http/Controllers/TeamController.php:55
 * @route '/api/teams/statistics'
 */
    const statisticsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: statistics.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TeamController::statistics
 * @see app/Http/Controllers/TeamController.php:55
 * @route '/api/teams/statistics'
 */
        statisticsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: statistics.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TeamController::statistics
 * @see app/Http/Controllers/TeamController.php:55
 * @route '/api/teams/statistics'
 */
        statisticsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: statistics.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    statistics.form = statisticsForm
/**
* @see \App\Http\Controllers\TeamController::personnelSearch
 * @see app/Http/Controllers/TeamController.php:301
 * @route '/api/teams/personnel-search'
 */
export const personnelSearch = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: personnelSearch.url(options),
    method: 'get',
})

personnelSearch.definition = {
    methods: ["get","head"],
    url: '/api/teams/personnel-search',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TeamController::personnelSearch
 * @see app/Http/Controllers/TeamController.php:301
 * @route '/api/teams/personnel-search'
 */
personnelSearch.url = (options?: RouteQueryOptions) => {
    return personnelSearch.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::personnelSearch
 * @see app/Http/Controllers/TeamController.php:301
 * @route '/api/teams/personnel-search'
 */
personnelSearch.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: personnelSearch.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TeamController::personnelSearch
 * @see app/Http/Controllers/TeamController.php:301
 * @route '/api/teams/personnel-search'
 */
personnelSearch.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: personnelSearch.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TeamController::personnelSearch
 * @see app/Http/Controllers/TeamController.php:301
 * @route '/api/teams/personnel-search'
 */
    const personnelSearchForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: personnelSearch.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TeamController::personnelSearch
 * @see app/Http/Controllers/TeamController.php:301
 * @route '/api/teams/personnel-search'
 */
        personnelSearchForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: personnelSearch.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TeamController::personnelSearch
 * @see app/Http/Controllers/TeamController.php:301
 * @route '/api/teams/personnel-search'
 */
        personnelSearchForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: personnelSearch.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    personnelSearch.form = personnelSearchForm
/**
* @see \App\Http\Controllers\TeamController::members
 * @see app/Http/Controllers/TeamController.php:324
 * @route '/api/teams/{team}/members'
 */
export const members = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: members.url(args, options),
    method: 'get',
})

members.definition = {
    methods: ["get","head"],
    url: '/api/teams/{team}/members',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TeamController::members
 * @see app/Http/Controllers/TeamController.php:324
 * @route '/api/teams/{team}/members'
 */
members.url = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { team: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { team: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    team: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        team: typeof args.team === 'object'
                ? args.team.id
                : args.team,
                }

    return members.definition.url
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::members
 * @see app/Http/Controllers/TeamController.php:324
 * @route '/api/teams/{team}/members'
 */
members.get = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: members.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TeamController::members
 * @see app/Http/Controllers/TeamController.php:324
 * @route '/api/teams/{team}/members'
 */
members.head = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: members.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TeamController::members
 * @see app/Http/Controllers/TeamController.php:324
 * @route '/api/teams/{team}/members'
 */
    const membersForm = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: members.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TeamController::members
 * @see app/Http/Controllers/TeamController.php:324
 * @route '/api/teams/{team}/members'
 */
        membersForm.get = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: members.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TeamController::members
 * @see app/Http/Controllers/TeamController.php:324
 * @route '/api/teams/{team}/members'
 */
        membersForm.head = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: members.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    members.form = membersForm
/**
* @see \App\Http\Controllers\TeamController::store
 * @see app/Http/Controllers/TeamController.php:67
 * @route '/teams'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/teams',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\TeamController::store
 * @see app/Http/Controllers/TeamController.php:67
 * @route '/teams'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::store
 * @see app/Http/Controllers/TeamController.php:67
 * @route '/teams'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\TeamController::store
 * @see app/Http/Controllers/TeamController.php:67
 * @route '/teams'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TeamController::store
 * @see app/Http/Controllers/TeamController.php:67
 * @route '/teams'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
/**
* @see \App\Http\Controllers\TeamController::update
 * @see app/Http/Controllers/TeamController.php:98
 * @route '/teams/{team}'
 */
export const update = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/teams/{team}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\TeamController::update
 * @see app/Http/Controllers/TeamController.php:98
 * @route '/teams/{team}'
 */
update.url = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { team: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { team: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    team: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        team: typeof args.team === 'object'
                ? args.team.id
                : args.team,
                }

    return update.definition.url
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::update
 * @see app/Http/Controllers/TeamController.php:98
 * @route '/teams/{team}'
 */
update.put = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\TeamController::update
 * @see app/Http/Controllers/TeamController.php:98
 * @route '/teams/{team}'
 */
    const updateForm = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TeamController::update
 * @see app/Http/Controllers/TeamController.php:98
 * @route '/teams/{team}'
 */
        updateForm.put = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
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
* @see \App\Http\Controllers\TeamController::destroy
 * @see app/Http/Controllers/TeamController.php:137
 * @route '/teams/{team}'
 */
export const destroy = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/teams/{team}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\TeamController::destroy
 * @see app/Http/Controllers/TeamController.php:137
 * @route '/teams/{team}'
 */
destroy.url = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { team: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { team: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    team: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        team: typeof args.team === 'object'
                ? args.team.id
                : args.team,
                }

    return destroy.definition.url
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::destroy
 * @see app/Http/Controllers/TeamController.php:137
 * @route '/teams/{team}'
 */
destroy.delete = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\TeamController::destroy
 * @see app/Http/Controllers/TeamController.php:137
 * @route '/teams/{team}'
 */
    const destroyForm = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TeamController::destroy
 * @see app/Http/Controllers/TeamController.php:137
 * @route '/teams/{team}'
 */
        destroyForm.delete = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
/**
* @see \App\Http\Controllers\TeamController::archive
 * @see app/Http/Controllers/TeamController.php:143
 * @route '/teams/{team}/archive'
 */
export const archive = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: archive.url(args, options),
    method: 'post',
})

archive.definition = {
    methods: ["post"],
    url: '/teams/{team}/archive',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\TeamController::archive
 * @see app/Http/Controllers/TeamController.php:143
 * @route '/teams/{team}/archive'
 */
archive.url = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { team: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { team: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    team: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        team: typeof args.team === 'object'
                ? args.team.id
                : args.team,
                }

    return archive.definition.url
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::archive
 * @see app/Http/Controllers/TeamController.php:143
 * @route '/teams/{team}/archive'
 */
archive.post = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: archive.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\TeamController::archive
 * @see app/Http/Controllers/TeamController.php:143
 * @route '/teams/{team}/archive'
 */
    const archiveForm = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: archive.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TeamController::archive
 * @see app/Http/Controllers/TeamController.php:143
 * @route '/teams/{team}/archive'
 */
        archiveForm.post = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: archive.url(args, options),
            method: 'post',
        })
    
    archive.form = archiveForm
/**
* @see \App\Http\Controllers\TeamController::restore
 * @see app/Http/Controllers/TeamController.php:291
 * @route '/teams/{team}/restore'
 */
export const restore = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

restore.definition = {
    methods: ["post"],
    url: '/teams/{team}/restore',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\TeamController::restore
 * @see app/Http/Controllers/TeamController.php:291
 * @route '/teams/{team}/restore'
 */
restore.url = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { team: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { team: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    team: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        team: typeof args.team === 'object'
                ? args.team.id
                : args.team,
                }

    return restore.definition.url
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::restore
 * @see app/Http/Controllers/TeamController.php:291
 * @route '/teams/{team}/restore'
 */
restore.post = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: restore.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\TeamController::restore
 * @see app/Http/Controllers/TeamController.php:291
 * @route '/teams/{team}/restore'
 */
    const restoreForm = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: restore.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TeamController::restore
 * @see app/Http/Controllers/TeamController.php:291
 * @route '/teams/{team}/restore'
 */
        restoreForm.post = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: restore.url(args, options),
            method: 'post',
        })
    
    restore.form = restoreForm
/**
* @see \App\Http\Controllers\TeamController::complete
 * @see app/Http/Controllers/TeamController.php:149
 * @route '/teams/{team}/complete'
 */
export const complete = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

complete.definition = {
    methods: ["post"],
    url: '/teams/{team}/complete',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\TeamController::complete
 * @see app/Http/Controllers/TeamController.php:149
 * @route '/teams/{team}/complete'
 */
complete.url = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { team: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { team: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    team: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        team: typeof args.team === 'object'
                ? args.team.id
                : args.team,
                }

    return complete.definition.url
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::complete
 * @see app/Http/Controllers/TeamController.php:149
 * @route '/teams/{team}/complete'
 */
complete.post = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: complete.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\TeamController::complete
 * @see app/Http/Controllers/TeamController.php:149
 * @route '/teams/{team}/complete'
 */
    const completeForm = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: complete.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TeamController::complete
 * @see app/Http/Controllers/TeamController.php:149
 * @route '/teams/{team}/complete'
 */
        completeForm.post = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: complete.url(args, options),
            method: 'post',
        })
    
    complete.form = completeForm
/**
* @see \App\Http\Controllers\TeamController::personnelByType
 * @see app/Http/Controllers/TeamController.php:275
 * @route '/teams/personnel-by-type/{type}'
 */
export const personnelByType = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: personnelByType.url(args, options),
    method: 'get',
})

personnelByType.definition = {
    methods: ["get","head"],
    url: '/teams/personnel-by-type/{type}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\TeamController::personnelByType
 * @see app/Http/Controllers/TeamController.php:275
 * @route '/teams/personnel-by-type/{type}'
 */
personnelByType.url = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { type: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    type: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        type: args.type,
                }

    return personnelByType.definition.url
            .replace('{type}', parsedArgs.type.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::personnelByType
 * @see app/Http/Controllers/TeamController.php:275
 * @route '/teams/personnel-by-type/{type}'
 */
personnelByType.get = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: personnelByType.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\TeamController::personnelByType
 * @see app/Http/Controllers/TeamController.php:275
 * @route '/teams/personnel-by-type/{type}'
 */
personnelByType.head = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: personnelByType.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\TeamController::personnelByType
 * @see app/Http/Controllers/TeamController.php:275
 * @route '/teams/personnel-by-type/{type}'
 */
    const personnelByTypeForm = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: personnelByType.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\TeamController::personnelByType
 * @see app/Http/Controllers/TeamController.php:275
 * @route '/teams/personnel-by-type/{type}'
 */
        personnelByTypeForm.get = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: personnelByType.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\TeamController::personnelByType
 * @see app/Http/Controllers/TeamController.php:275
 * @route '/teams/personnel-by-type/{type}'
 */
        personnelByTypeForm.head = (args: { type: string | number } | [type: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: personnelByType.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    personnelByType.form = personnelByTypeForm
/**
* @see \App\Http\Controllers\TeamController::saveResults
 * @see app/Http/Controllers/TeamController.php:158
 * @route '/teams/{team}/save-results'
 */
export const saveResults = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveResults.url(args, options),
    method: 'post',
})

saveResults.definition = {
    methods: ["post"],
    url: '/teams/{team}/save-results',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\TeamController::saveResults
 * @see app/Http/Controllers/TeamController.php:158
 * @route '/teams/{team}/save-results'
 */
saveResults.url = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { team: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { team: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    team: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        team: typeof args.team === 'object'
                ? args.team.id
                : args.team,
                }

    return saveResults.definition.url
            .replace('{team}', parsedArgs.team.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\TeamController::saveResults
 * @see app/Http/Controllers/TeamController.php:158
 * @route '/teams/{team}/save-results'
 */
saveResults.post = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: saveResults.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\TeamController::saveResults
 * @see app/Http/Controllers/TeamController.php:158
 * @route '/teams/{team}/save-results'
 */
    const saveResultsForm = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: saveResults.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\TeamController::saveResults
 * @see app/Http/Controllers/TeamController.php:158
 * @route '/teams/{team}/save-results'
 */
        saveResultsForm.post = (args: { team: number | { id: number } } | [team: number | { id: number } ] | number | { id: number }, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: saveResults.url(args, options),
            method: 'post',
        })
    
    saveResults.form = saveResultsForm
const teams = {
    index: Object.assign(index, index),
report: Object.assign(report, report),
reportData: Object.assign(reportData, reportData),
data: Object.assign(data, data),
statistics: Object.assign(statistics, statistics),
personnelSearch: Object.assign(personnelSearch, personnelSearch),
members: Object.assign(members, members),
store: Object.assign(store, store),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
archive: Object.assign(archive, archive),
restore: Object.assign(restore, restore),
complete: Object.assign(complete, complete),
personnelByType: Object.assign(personnelByType, personnelByType),
saveResults: Object.assign(saveResults, saveResults),
}

export default teams