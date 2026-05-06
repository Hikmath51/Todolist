
Parse.Cloud.beforeSave(Parse.User, (request) => {

  const user = request.object;
  
  if (user.isNew()) {

    if (!user.get('lastname') || user.get('lastname').trim() === '') {
      throw new Error('The lastname is required');
    }

    if (!user.get('email') || user.get('email').trim() === '') {
      throw new Error('Email is required');
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(user.get('email'))) {
      throw new Error('Invalid email format');
    }

    if (!user.get('password') || user.get('password').length < 6) {
      throw new Error('The password must contain at least 6 characters');
    }

    user.set('lastname', user.get('lastname').trim());
    user.set('username', user.get('username').trim());
    user.set('email', user.get('email').trim().toLowerCase());
  }

});
  
Parse.Cloud.afterSave(Parse.User, (request) => {
  if (request.object.isNew) {
      console.log(`Nouvel utilisateur : ${request.object.get('email')}`);
  }
});
