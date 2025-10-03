const NotAllowed = () => {
  console.warn("NotAllowed component rendered");
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Erreur 405</h1>
        <p className="text-xl text-gray-600 mb-4">
          Vous n'avez pas accès à cette page
        </p>
        <p className="text-xl text-gray-600 mb-4">
          Merci de contacter l'administrateur si vous pensez qu'il s'agit d'une erreur.
        </p>
        <a href="/" className="text-blue-500 hover:text-blue-700 underline">
          Retour à l'accueil
        </a>
      </div>
    </div>
  );
};
export default NotAllowed;
