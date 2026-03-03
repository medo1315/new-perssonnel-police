import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import evaluationD2b15c from './evaluation'
import distribution from './distribution'
import dailyStatistic from './daily-statistic'
/**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
export const leaves = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: leaves.url(options),
    method: 'get',
})

leaves.definition = {
    methods: ["get","head"],
    url: '/dashboard/leaves',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
leaves.url = (options?: RouteQueryOptions) => {
    return leaves.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
leaves.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: leaves.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
leaves.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: leaves.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
    const leavesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: leaves.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
        leavesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: leaves.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::leaves
 * @see app/Http/Controllers/HomeController.php:250
 * @route '/dashboard/leaves'
 */
        leavesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: leaves.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    leaves.form = leavesForm
/**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
export const evaluation = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: evaluation.url(options),
    method: 'get',
})

evaluation.definition = {
    methods: ["get","head"],
    url: '/dashboard/evaluation',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
evaluation.url = (options?: RouteQueryOptions) => {
    return evaluation.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
evaluation.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: evaluation.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
evaluation.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: evaluation.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
    const evaluationForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: evaluation.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
        evaluationForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: evaluation.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::evaluation
 * @see app/Http/Controllers/HomeController.php:319
 * @route '/dashboard/evaluation'
 */
        evaluationForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: evaluation.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    evaluation.form = evaluationForm
/**
* @see \App\Http\Controllers\HomeController::statistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
export const statistics = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: statistics.url(options),
    method: 'get',
})

statistics.definition = {
    methods: ["get","head"],
    url: '/api/dashboard/statistics',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::statistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
statistics.url = (options?: RouteQueryOptions) => {
    return statistics.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::statistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
statistics.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: statistics.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::statistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
statistics.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: statistics.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::statistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
    const statisticsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: statistics.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::statistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
 */
        statisticsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: statistics.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::statistics
 * @see app/Http/Controllers/HomeController.php:370
 * @route '/api/dashboard/statistics'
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
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
export const fullForce = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fullForce.url(options),
    method: 'get',
})

fullForce.definition = {
    methods: ["get","head"],
    url: '/dashboard/full-force',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
fullForce.url = (options?: RouteQueryOptions) => {
    return fullForce.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
fullForce.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fullForce.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
fullForce.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: fullForce.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
    const fullForceForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: fullForce.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
        fullForceForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fullForce.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::fullForce
 * @see app/Http/Controllers/HomeController.php:1118
 * @route '/dashboard/full-force'
 */
        fullForceForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fullForce.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    fullForce.form = fullForceForm
/**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
export const drivers = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: drivers.url(options),
    method: 'get',
})

drivers.definition = {
    methods: ["get","head"],
    url: '/dashboard/drivers',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
drivers.url = (options?: RouteQueryOptions) => {
    return drivers.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
drivers.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: drivers.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
drivers.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: drivers.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
    const driversForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: drivers.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
        driversForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: drivers.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::drivers
 * @see app/Http/Controllers/HomeController.php:1129
 * @route '/dashboard/drivers'
 */
        driversForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: drivers.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    drivers.form = driversForm
/**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
export const penalties = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: penalties.url(options),
    method: 'get',
})

penalties.definition = {
    methods: ["get","head"],
    url: '/dashboard/penalties',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
penalties.url = (options?: RouteQueryOptions) => {
    return penalties.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
penalties.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: penalties.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
penalties.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: penalties.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
    const penaltiesForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: penalties.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
        penaltiesForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: penalties.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::penalties
 * @see app/Http/Controllers/HomeController.php:1140
 * @route '/dashboard/penalties'
 */
        penaltiesForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: penalties.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    penalties.form = penaltiesForm
/**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
export const weaponsBan = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: weaponsBan.url(options),
    method: 'get',
})

weaponsBan.definition = {
    methods: ["get","head"],
    url: '/dashboard/weapons-ban',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
weaponsBan.url = (options?: RouteQueryOptions) => {
    return weaponsBan.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
weaponsBan.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: weaponsBan.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
weaponsBan.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: weaponsBan.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
    const weaponsBanForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: weaponsBan.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
        weaponsBanForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: weaponsBan.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::weaponsBan
 * @see app/Http/Controllers/HomeController.php:1168
 * @route '/dashboard/weapons-ban'
 */
        weaponsBanForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: weaponsBan.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    weaponsBan.form = weaponsBanForm
/**
* @see \App\Http\Controllers\HomeController::categoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
export const categoryPersonnel = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categoryPersonnel.url(options),
    method: 'get',
})

categoryPersonnel.definition = {
    methods: ["get","head"],
    url: '/api/dashboard/category-personnel',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::categoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
categoryPersonnel.url = (options?: RouteQueryOptions) => {
    return categoryPersonnel.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::categoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
categoryPersonnel.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: categoryPersonnel.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::categoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
categoryPersonnel.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: categoryPersonnel.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::categoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
    const categoryPersonnelForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: categoryPersonnel.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::categoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
        categoryPersonnelForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: categoryPersonnel.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::categoryPersonnel
 * @see app/Http/Controllers/HomeController.php:377
 * @route '/api/dashboard/category-personnel'
 */
        categoryPersonnelForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: categoryPersonnel.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    categoryPersonnel.form = categoryPersonnelForm
const dashboard = {
    leaves: Object.assign(leaves, leaves),
evaluation: Object.assign(evaluation, evaluationD2b15c),
statistics: Object.assign(statistics, statistics),
distribution: Object.assign(distribution, distribution),
dailyStatistic: Object.assign(dailyStatistic, dailyStatistic),
fullForce: Object.assign(fullForce, fullForce),
drivers: Object.assign(drivers, drivers),
penalties: Object.assign(penalties, penalties),
weaponsBan: Object.assign(weaponsBan, weaponsBan),
categoryPersonnel: Object.assign(categoryPersonnel, categoryPersonnel),
}

export default dashboard