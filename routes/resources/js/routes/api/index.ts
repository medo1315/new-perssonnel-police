import promotions from './promotions'
import roles from './roles'
import permissions from './permissions'
import scanner from './scanner'
const api = {
    promotions: Object.assign(promotions, promotions),
roles: Object.assign(roles, roles),
permissions: Object.assign(permissions, permissions),
scanner: Object.assign(scanner, scanner),
}

export default api