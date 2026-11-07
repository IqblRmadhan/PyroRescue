// Satu renderer untuk materi semua level; isi materi berada di Level*Challenges.js.
export default class LearningPanel {
    constructor(root, challenges) {
        this.root = root;
        this.challenges = challenges;

        for (const step of this.root.querySelectorAll('[data-lesson-step]')) {
            step.addEventListener('click', () => {
                this.showLesson(Number(step.dataset.lessonStep));
            });
        }
    }

    setChallenge(challengeNumber) {
        const current = this.challenges[challengeNumber];
        const lessonNumber = current?.lesson && current?.example ? challengeNumber : 3;
        this.showLesson(lessonNumber);
    }

    showLesson(lessonNumber) {
        const lesson = this.challenges[lessonNumber];
        if (!lesson?.lesson || !lesson?.example) return;

        this.root.querySelector('#lesson-title').textContent = lesson.lessonTitle ?? lesson.title;
        this.root.querySelector('#lesson-code').textContent = lesson.example;
        this.root.querySelector('#lesson-explanation').textContent = lesson.lesson;
        this.root.querySelector('#lesson-effect').textContent = lesson.effect;
        for (const step of this.root.querySelectorAll('[data-lesson-step]')) {
            if (Number(step.dataset.lessonStep) === lessonNumber) {
                step.setAttribute('aria-current', 'step');
            } else {
                step.removeAttribute('aria-current');
            }
        }
    }
}
