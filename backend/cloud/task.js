
Parse.Cloud.beforeSave('Task', (request) => {
    const task = request.object;

    if (task.isNew()) {

        if(!request.user) {
            throw new Error('Vous devez etre connectée pour enregistrer une tache');
        }

        task.set('userId', request.user.id);

        const acl = new Parse.ACL();
        acl.setReadAccess(request.user.id, true);
        acl.setWriteAccess(request.user.id, true);

        task.setACL(acl);

        if (!task.get('title') || task.get('title').trim() === '') {
            throw new Error('Le titre est obligatoire');
        }
    
        if(!task.has('priority')) {
            task.set('priority', 'low');
        } 

        if(!task.has('statut')) {
            task.set('statut', 'to do');
        }

        if (task.get('statut') === 'finished') {
            task.set('completed', true);
        }else {
            task.set('completed', false);
        }

        if (task.get('description')) {
            task.set('description', task.get('description').trim());
        }
    
        if (!task.has('completed')) {
            task.set('completed', false);
        }
    
        if(task.get('completed') && !task.get('completedAt')) {
            task.set('completedAt', new Date());
        }
    
        if(!task.get('completed') && task.get('completedAt')) {
            task.unset('completedAt');
        }
    }else {

        if(!request.user) {
            throw new Error('Vous devez etre connectée pour enregistrer une tache');
        }

        if(task.dirty('userId')){
            throw new Error('Impossible de modifier le propriétaire d\'une tache');
        }

        if (task.dirty('title')) {   
            if (!task.get('title') || task.get('title').trim() === '') {
                throw new Error('Le titre doit etre défini');
            }
        }

        if (task.get('statut') === 'finished') {
            task.set('completed', true);
        }else {
            task.set('completed', false);
        }
    }  
})

Parse.Cloud.afterDelete('Task', (request) => {
    console.log(`Task delete: ${request.object.id}`);    
})