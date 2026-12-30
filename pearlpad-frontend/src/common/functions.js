export const setTextColor = (cat) => {
    switch (cat) {
        case "Work":
            return 'text-blue-500';
        
        case "Personal":
            return 'text-green-500';

        case "Ideas":
            return 'text-yellow-500';

        case "Study":
            return 'text-purple-500'
    };
};

export const setBgColor = (cat) => {
    switch (cat) {
        case "Work":
            return 'bg-blue-100';
        
        case "Personal":
            return 'bg-green-100';
        
        case "Ideas":
            return 'bg-yellow-100';
        
        case "Study":
            return 'bg-purple-100';
    };
};


export const delay = (d) =>{
    return new Promise((res, rej) => {
        setTimeout(() => {
            res()
        }, d * 1000)
    });
};

export const normalizeName = (name) => {
    const normalizedName = name[0].toUpperCase() + name.slice(1);
    return normalizedName;
};

export const normalizedDate = (date) => {
    const d = new Date(date);
    return d.toLocaleDateString();
};

export const filterNotesByTitle = (notes = [], searchQuery = '') => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if(!query) return notes;

    return notes.filter((note) => 
        (note?.title ?? '').trim().toLocaleLowerCase().startsWith(query)
    );
};