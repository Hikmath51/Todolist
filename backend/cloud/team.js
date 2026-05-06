Parse.Cloud.define('createTeam', async(request) => {

  const Team = Parse.Object.extend('Team');
  const team = new Team();
    
  if(!request.user) {
    throw new Error('Vous devez etre connectée pour créer une team');
  }

  const {name, description} = request.params;

  if (!name || name.trim() === '') {
    throw new Error('Veillez attribuer un nom à votre team');
  }

  const existQuery = new Parse.Query('Team');
  existQuery.equalTo('name', name.trim());
  const exist = await existQuery.first({useMasterKey: true});
  if (exist) {
    throw new Error('Une team existe déja evec cet nom, veillez en choisir un nouveau');
  }

  team.set('name', name.trim());
  team.set('description', description?.trim() || '');
  team.set('ownerId', request.user.id);
  team.set('memberIds', [request.user.id]);

  const acl = new Parse.ACL();
  acl.setPublicReadAccess( true);
  acl.setWriteAccess(request.user.id, true);
  team.setACL(acl);

  await team.save(null, { useMasterKey: true });
  return { objectId: team.id, name: team.get('name') };
})

Parse.Cloud.define('inviteTeam', async (request) => {
    if(!request.user) {
        throw new Error('Veillez vous connectez pour commencer');
    }

    const { teamId, email } = request.params;

    const teamQuery = new Parse.Query('Team');
    const team = await teamQuery.get(teamId, {useMasterKey: true});
    if(team.get('ownerId') !== request.user.id) {
        throw new Error('Seul le propriétaire de la team peut inviter d\'autres memebres.');
    }

    const userQuery = new Parse.Query(Parse.User);
    userQuery.equalTo('email', email);
    let invitedUser = await userQuery.first({useMasterKey: true});

    if (!invitedUser) {
        throw new Error('Aucun utilisateur trouvé avec cet mail');
    }
    if (invitedUser.id === request.user.id) {
        throw new Error('Etant propriétaire, vous ne pouvez vous invitez vous-meme');
    }
    const memberIds = team.get('memberIds') || [];
    if(memberIds.includes(invitedUser.id)) {
        throw new Error('Cet utilisateur est déja membre de votre team');
    }

    const Invitation = Parse.Object.extend('TeamInvitation');
    const invitation = new Invitation();
    invitation.set('teamId', teamId);
    invitation.set('teamName', team.get('name'));
    invitation.set('invitedUserId', invitedUser.id);
    invitation.set('invitedByUserId', request.user.id);
    invitation.set('invitedByUsername', request.user.get('username'));
    invitation.set('statut', 'en attente');

    const acl = new Parse.ACL();
    acl.setReadAccess(invitedUser.id, true);
    acl.setWriteAccess(invitedUser.id, true);
    acl.setReadAccess(request.user.id, true);
    invitation.setACL(acl);

    await invitation.save(null, { useMasterKey: true });
    return { success: true, invitedUser: invitedUser.get('username') };
})

Parse.Cloud.define('reponseInvitation', async (request) => {
    if(!request.user) {
        throw new Error('Veillez vous connectez pour commencer');
    }

    const { invitationId, accepter } = request.params;

    const inviteQuery = new Parse.Query('TeamInvitation');
    const invitation = await inviteQuery.get(invitationId, {useMasterKey: true});

    if(accepter) {
      const teamQuery = new Parse.Query('Team');
      const team = await teamQuery.get(invitation.get('teamId'), { useMasterKey: true });
      const memberIds = team.get('memberIds') || [];
      memberIds.push(request.user.id);
      team.set('memberIds', memberIds);
      await team.save(null, { useMasterKey: true });
      invitation.set('statut', 'accepter');
    }else {
      invitation.set('statut', 'refuser');
    }

    // console.log(accepter);
    // console.log(typeof accepter);
    
    await invitation.save(null, { useMasterKey: true });
    return { success: true, statut: accepter ? 'accepter' : 'refuser' };
})

Parse.Cloud.define('TeamTasks', async (request) => {
    if(!request.user) {
        throw new Error('Veillez vous connectez pour commencer');
    }

    const { teamId, title, description, priority, assignedTo, dateDebut, dateFin } = request.params;

    const teamQuery = new Parse.Query('Team');
    const team = await teamQuery.get(teamId, { useMasterKey: true });

    if(team.get('ownerId') !== request.user.id){
        throw new Error('Seul le propriétaire de cette team peut créer une tache');
    }

    if (assignedTo && typeof assignedTo === 'string') {
      const memberIds = team.get('memberIds') || [];
      if (!memberIds.includes(assignedTo)) {
        throw new Error('Cet utilisateur n\'est pas membres de cet team');
      }
    }

    if (!title || title.trim() === '') {
        throw new Error('Le titre est obligatoire');
    }

    const TeamTask = Parse.Object.extend('TeamTask');
    const task = new TeamTask();
    task.set('teamId', teamId);
    task.set('teamName', team.get('name'));
    task.set('title', title.trim());
    task.set('description', description?.trim() || '');
    task.set('priority', priority || 'low');
    task.set('statut', 'to do');
    task.set('completed', false);
    task.set('assignedTo', assignedTo || null);
    task.set('createdBy', request.user.id);
    task.set('dateDebut', dateDebut ? new Date(dateDebut) : null);
    task.set('dateFin', dateFin ? new Date(dateFin) : null);

    if (assignedTo && typeof assignedTo === 'string') {
      task.set('assignedTo', assignedTo);
    } else {
      task.set('assignedTo', null);
    }

    const acl = new Parse.ACL();
    acl.setReadAccess(request.user.id, true);
    // acl.setReadAccess(memberIds, true);
    acl.setWriteAccess(request.user.id, true);
    if (assignedTo) {
      acl.setReadAccess(assignedTo, true);
      acl.setWriteAccess(assignedTo, true);
    }
    task.setACL(acl);

    await task.save(null, { useMasterKey: true });
    return { objectId: task.id, title: task.get('title') };

})

Parse.Cloud.define('updateTask', async (request) => {
    if(!request.user) {
        throw new Error('Veillez vous connectez pour commencer');
    }

    const { taskId, statut } = request.params;

    const taskQuery = new Parse.Query('TeamTask');
    const task = await taskQuery.get(taskId, {useMasterKey: true})

    const teamQuery = new Parse.Query('Team');
    const team = await teamQuery.get(task.get('teamId'), { useMasterKey: true });
    const Owner = team.get('ownerId') === request.user.id;
    const Assigned = task.get('assignedTo') === request.user.id;

    if(!Owner && !Assigned) {
        throw new Error('Vous n\'etes pas autorisé à modifier cette tache')
    }

    task.set('statut', statut);
    if (statut === 'finished') {
      task.set('completed', true);
      task.set('completedAt', new Date());
    } else {
      task.set('completed', false);
      task.unset('completedAt');
    }

    await task.save(null, { useMasterKey: true });
    return { success: true, statut };
})

  Parse.Cloud.define('getMyTeams', async (request) => {
    if(!request.user) {
        throw new Error('Veillez vous connectez pour commencer');
    }
  
    const query = new Parse.Query('Team');
    query.containedIn('memberIds', [request.user.id]);
    query.descending('createdAt');
    const teams = await query.find({ useMasterKey: true });
  
    return teams.map(t => ({
      objectId: t.id,
      name: t.get('name'),
      description: t.get('description'),
      ownerId: t.get('ownerId'),
      memberIds: t.get('memberIds'),
    }));
  });
  
  Parse.Cloud.define('getMyInvitations', async (request) => {
    if(!request.user) {
        throw new Error('Veillez vous connectez pour commencer');
    }
  
    const query = new Parse.Query('TeamInvitation');
    query.equalTo('invitedUserId', request.user.id);
    query.equalTo('statut','en attente');
    const invitations = await query.find({ useMasterKey: true });
  
    return invitations.map(i => ({
      objectId: i.id,
      teamId: i.get('teamId'),
      teamName: i.get('teamName'),
      invitedByUsername: i.get('invitedByUsername'),
      statut: i.get('statut'),
    }));
  });
  
  Parse.Cloud.define('getTeamTasks', async (request) => {
    if(!request.user) {
      throw new Error('Veillez vous connectez pour commencer');
    }
  
    const { teamId } = request.params;
  
    const teamQuery = new Parse.Query('Team');
    const team = await teamQuery.get(teamId, { useMasterKey: true });
    const memberIds = team.get('memberIds') || [];
    if (!memberIds.includes(request.user.id)) {
      throw new Error('Vous n\'etes pas membre de cette team.');
    }
  
    const taskQuery = new Parse.Query('TeamTask');
    taskQuery.equalTo('teamId', teamId);
    taskQuery.descending('createdAt');
    const tasks = await taskQuery.find({ useMasterKey: true });
  
    return tasks.map(t => ({
      objectId: t.id,
      title: t.get('title'),
      description: t.get('description'),
      priority: t.get('priority'),
      statut: t.get('statut'),
      completed: t.get('completed'),
      assignedTo: t.get('assignedTo'),
      createdBy: t.get('createdBy'),
      dateDebut: t.get('dateDebut'),
      dateFin: t.get('dateFin'),
    }));

  });

  Parse.Cloud.define('getTeamMembers', async (request) => {
    if(!request.user) {
      throw new Error('Veillez vous connectez pour commencer');
    }

    const { teamId } = request.params;

    const teamQuery = new Parse.Query('Team');
    const team = await teamQuery.get(teamId, { useMasterKey: true });
    const memberIds = team.get('memberIds') || [];

    const userQuery = new Parse.Query(Parse.User);
    userQuery.containedIn('objectId', memberIds);
    const users = await userQuery.find({useMasterKey: true});

    return users.map(u => ({
      objectId: u.id,
      username: u.get('username'),
      lastname: u.get('lastname'),
    }))

  })