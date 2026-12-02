use std::time::{Duration, Instant};

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Direction {
    Up,
    Down,
    Left,
    Right,
    Previous,
    Next,
}

#[derive(Default)]
pub struct Navigation {
    held: Option<(Direction, Instant)>,
    pub keyboard: bool,
}
impl Navigation {
    pub fn step(
        &mut self,
        now: Instant,
        input: Option<Direction>,
        pointer_moved: bool,
    ) -> Option<Direction> {
        if pointer_moved {
            self.keyboard = false;
        }
        let Some(direction) = input else {
            self.held = None;
            return None;
        };
        let delay = match self.held {
            Some((old, next)) if old == direction => {
                if now < next {
                    return None;
                }
                Duration::from_millis(170)
            }
            _ => Duration::from_millis(420),
        };
        self.held = Some((direction, now + delay));
        self.keyboard = true;
        Some(direction)
    }
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn focus_repeats_only_after_delay_and_stick_restores_click() {
        let mut nav = Navigation::default();
        let t = Instant::now();
        assert_eq!(
            nav.step(t, Some(Direction::Next), false),
            Some(Direction::Next)
        );
        assert!(nav.keyboard);
        assert_eq!(
            nav.step(t + Duration::from_millis(220), Some(Direction::Next), false),
            None
        );
        assert_eq!(
            nav.step(t + Duration::from_millis(430), Some(Direction::Next), false),
            Some(Direction::Next)
        );
        assert_eq!(
            nav.step(t + Duration::from_millis(450), Some(Direction::Left), false),
            Some(Direction::Left)
        );
        nav.step(t + Duration::from_millis(490), None, true);
        assert!(!nav.keyboard);
    }
}
