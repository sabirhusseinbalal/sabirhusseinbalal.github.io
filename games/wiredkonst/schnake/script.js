
// --types
// contains common types
/**
 * 2d directions enum
 */
var Direction;
(function (Direction) {
    Direction[Direction["Left"] = 1] = "Left";
    Direction[Direction["Right"] = 2] = "Right";
    Direction[Direction["Up"] = 3] = "Up";
    Direction[Direction["Down"] = 4] = "Down";
})(Direction || (Direction = {}));
/**
 * calculate and return the opposite direction of dir
 * @param {Direction} dir
 * @returns opposite direction
 */
function getOppositeDir(dir) {
    return dir % 2 + ((dir > 2) ? 3 : 1);
}
/**
 * get string of direction dir
 * @param dir direction
 * @returns str
 */
function printDir(dir) {
    switch (dir) {
        case Direction.Down: return "down";
        case Direction.Up: return "up";
        case Direction.Left: return "left";
        case Direction.Right: return "right";
    }
    return "undef";
}
var Point = /** @class */ (function () {
    function Point(x, y) {
        this.x = x;
        this.y = y;
    }
    return Point;
}());
/**
 * calc if two boxes collide
 * @param {Point} pointA first box point
 * @param {number} wA first box width
 * @param {number} hA first box height
 * @param {Point} pointB second box position
 * @param {number} wB second box width
 * @param {number} hB second box height
 * @returns true if there is an overlap
 */
function boxCollision(pointA, wA, hA, pointB, wB, hB) {
    var xA = pointA.x, yA = pointA.y;
    var xB = pointB.x, yB = pointB.y;
    return ((xB + wB > xA && xB < xA + wA) && (yB + hB > yA && yA + hA > yB));
}
var Rect = /** @class */ (function () {
    function Rect() {
    }
    /**
     * get smallest point of the rectangle
     * @returns point
     */
    Rect.prototype.getMin = function () {
        //return new Point(this.point.x,this.point.y);
        return this.point;
    };
    /**
     * get largest point of the rectangle
     * @returns point
     */
    Rect.prototype.getMax = function () {
        return new Point(this.point.x + this.w, this.point.y + this.h);
    };
    Rect.prototype.getX = function () {
        return this.point.x;
    };
    Rect.prototype.getY = function () {
        return this.point.y;
    };
    Rect.prototype.getW = function () {
        return this.w;
    };
    Rect.prototype.getH = function () {
        return this.h;
    };
    /**
     * transform the rectangle by existing object parameters, uses relative transformation
     * @param {{x?:number, y?:number,w?:number,h?:number,rel?:boolean}} obj parameter object, rel encodes whether the transformation is relative
     */
    Rect.prototype.transform = function (obj) {
        var r = ('rel' in obj) ? obj['rel'] : true;
        if ('y' in obj)
            this.point.y = obj['y'] + (r ? this.point.y : 0);
        if ('x' in obj)
            this.point.x = obj['x'] + (r ? this.point.x : 0);
        if ('w' in obj)
            this.w = obj['w'] + (r ? this.w : 0);
        if ('h' in obj)
            this.h = obj['h'] + (r ? this.h : 0);
    };
    /**
     * returns true if this rectangle and rectangle of position pos and dimension w and h are colliding
     * @param {Point} pos position secodn rectangle
     * @param {number} w width second rectangle
     * @param {number} h height second rectangle
     * @returns true if colliding
     */
    Rect.prototype.collidesWith = function (pos, w, h) {
        return boxCollision(this.getMin(), this.getW(), this.getH(), pos, w, h);
    };
    /**
     * convenience function for rect vs rect collision check, see collidesWith
     * @param {Rect} rectB
     * @returns true if colliding
     */
    Rect.prototype.collidesWithRect = function (rectB) {
        return boxCollision(this.getMin(), this.getW(), this.getH(), rectB.getMin(), rectB.getW(), rectB.getH());
    };
    /**
     * create a new rectangle using a point and dimension width/height
     * @param {Point} point
     * @param {number} w width
     * @param {number} h height
     * @returns rectangle
     */
    Rect.createRect1 = function (point, w, h) {
        var rect = new Rect();
        rect.point = point;
        rect.w = w;
        rect.h = h;
        return rect;
    };
    /**
     * create a rect using two points
     * @param {Point} pointA first point
     * @param {Point} pointB second point
     * @returns rectangle
     */
    Rect.createRect2 = function (pointA, pointB) {
        var rect = new Rect();
        var dX = pointA.x - pointB.x;
        var dY = pointA.y - pointB.y;
        rect.w = (dX > 0) ? dX : dX * (-1);
        rect.h = (dY > 0) ? dY : dY * (-1);
        rect.point = new Point(0, 0);
        rect.point.x = (pointA.x > pointB.x) ? pointB.x : pointA.x;
        rect.point.y = (pointA.y > pointB.y) ? pointB.y : pointA.y;
        return rect;
    };
    /**
     * get the overlap of both rectangles
     * @param {Rect} rectA first rectangle
     * @param {Rect} rectB second rectangle
     * @returns null if theres no overlap, otherwise a rectangle of the overlap
     */
    Rect.getOverlap = function (rectA, rectB) {
        if (!rectA.collidesWithRect(rectB))
            return null;
        var minPointA = rectA.getMin();
        var maxPointA = rectA.getMax();
        var minPointB = rectB.getMin();
        var maxPointB = rectB.getMax();
        var minPoint = new Point(Math.max(minPointA.x, minPointB.x), Math.max(minPointA.y, minPointB.y));
        var maxPoint = new Point(Math.min(maxPointA.x, maxPointB.x), Math.min(maxPointA.y, maxPointB.y));
        //alt. check if they are min and max point, then they collide, otherwise theres no overlap
        return Rect.createRect2(minPoint, maxPoint);
    };
    return Rect;
}());
/**
 * get random number between min and max
 * @param min minimal integer
 * @param max maximal integer
 * @returns random integer between min and max
 */
function getRandR(min, max) {
    return Math.round(min + Math.random() * (max - min));
}

// --snake
// contains snake logic
var Curve = /** @class */ (function () {
    function Curve(point, from, to) {
        this.point = point;
        this.fromDir = from;
        this.toDir = to;
        this.passedLength = 0;
    }
    return Curve;
}());
var Snake = /** @class */ (function () {
    function Snake(gameWidth, gameHeight) {
        //if this snake is alive
        this.alive = true;
        //movement stats
        this.normalSpeed = 2;
        this.fastSpeed = 8;
        this.acceleration = 0.5; //linear
        //current velocities
        this.dX = 0;
        this.dY = 0;
        // the current static curves
        this.curves = [];
        // the current hitboxes
        this.hitboxes = [];
        // all positions where the snake heads need to be drawn
        this.snakeHeads = [];
        //save some vars from upperlevel
        this.gameAreaWidth = gameWidth;
        this.gameAreaHeight = gameHeight;
        //place snake in the middle of the canvas facing upwards
        var initLength = 2; //2
        this.size = Math.round(0.07 * this.gameAreaHeight);
        this.length = initLength * this.size;
        var x = Math.round((this.gameAreaWidth - this.size) * 0.5);
        var y = Math.round((this.gameAreaHeight - this.length) * 0.5);
        this.point = new Point(x, y);
        this.currLookDir = Direction.Up;
        this.nextLookDir = this.currLookDir;
        this.goalSpeed=this.normalSpeed;
        this.currLength = this.size;
        this.volume = this.size * this.length;
        //init all fields which includes all 9x9 tiles where [0,0] is the main field 
        this.fields = [];
        this.fieldOffsets = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [0, 0], [-1, 1], [0, 1], [1, 1]];
        for (var _i = 0, _a = this.fieldOffsets; _i < _a.length; _i++) {
            var offset = _a[_i];
            var point = new Point(offset[0] * this.gameAreaWidth, offset[1] * this.gameAreaHeight);
            this.fields.push(Rect.createRect1(point, this.gameAreaWidth, this.gameAreaHeight));
        }
    }
    /**
     * eat a food of size foodSize, increase length
     * @param {number} foodSize size of the food
     */
    Snake.prototype.eat = function (foodSize) {
        //gain the volume of the food
        var foodVolume = foodSize * foodSize;
        //scale to gained length:
        this.length += Math.round(foodVolume / this.size);
        this.volume += foodVolume;
    };
    /**
     * create point from given data for a very specific case
     * @param {number} mainAxisCo main axis coordinate
     * @param {number} otherAxisCo other axis coordinate
     * @param {boolean} mainAxisIsX if main axis is X, otherwise Y
     * @returns a new Point
     */
    Snake.prototype.createPointFrom1D = function (mainAxisCo, otherAxisCo, mainAxisIsX) {
        if (mainAxisIsX)
            return new Point(mainAxisCo, otherAxisCo);
        else
            return new Point(otherAxisCo, mainAxisCo);
    };
    /**
     * function for generating areas from fromPoint to toPoint in direction fromDir
     * pushes all generated areas which shouldnt be mirrored to areas
     * pushes all areas which need to be mirrored to mirrored for all currently added areas
     * @param {Rect[]} areas list of all areas
     * @param {Rect[]} mirrored list of areas which need to be mirrored
     * @param {Point} fromPoint point from which to create the area
     * @param {Direction} fromDir direction in which to extend the area from fromPoint
     * @param {Point} toPoint point where area ends
     */
    Snake.prototype.createArea = function (areas, mirrored, fromPoint, fromDir, toPoint) {
        //assume points to have an equal position member
        //convert the problem of calculating the distance to an 1d problem
        var _from = 0, _to = 0, _max = 0, _otherAxis = 0;
        var _neg, _x_axis; //if "going in the negative direction from fromPoint"
        switch (fromDir) {
            case Direction.Left:
            case Direction.Right:
                _from = fromPoint.x;
                _to = toPoint.x;
                _otherAxis = fromPoint.y;
                _x_axis = true;
                _max = this.gameAreaWidth;
                _neg = fromDir == Direction.Left;
                break;
            case Direction.Up:
            case Direction.Down:
                _from = fromPoint.y;
                _to = toPoint.y;
                _x_axis = false;
                _otherAxis = fromPoint.x;
                _max = this.gameAreaHeight;
                _neg = fromDir == Direction.Up;
        }
        //assume positions to be raw snake heads lol
        // "add" this snake head depending on the signedness of the direction
        if (!_neg) {
            _from += this.size;
            _to += this.size;
        }
        var _no_diff = _from < _to;
        var newAreas = [];
        //calc if it wraps around
        // thats the case for calc bools not_neg and (from is smaller than to)
        // which equals operation "not xor" which can be simpl. to:
        var wrapAround = (_neg || !_no_diff) && (!_neg || _no_diff);
        if (wrapAround) {
            //using area creation via 2 points, declaring points with naming convention:
            // p<area><pointnr>, pointnr increasing from left to right
            // yes this is actually not necessary since theyr only used once
            var pLeft2 = this.createPointFrom1D(Math.min(_from, _to), _otherAxis + this.size, _x_axis);
            var pLeft1 = this.createPointFrom1D(0, _otherAxis, _x_axis);
            newAreas.push(Rect.createRect2(pLeft1, pLeft2));
            var pRight1 = this.createPointFrom1D(Math.max(_from, _to), _otherAxis + this.size, _x_axis);
            var pRight2 = this.createPointFrom1D(_max, _otherAxis, _x_axis);
            newAreas.push(Rect.createRect2(pRight1, pRight2));
        }
        else {
            var p1 = this.createPointFrom1D(_from, _otherAxis, _x_axis);
            var p2 = this.createPointFrom1D(_to, _otherAxis + this.size, _x_axis);
            newAreas.push(Rect.createRect2(p1, p2));
        }
        //update array parameters:
        for (var _i = 0, newAreas_1 = newAreas; _i < newAreas_1.length; _i++) {
            var area = newAreas_1[_i];
            //check if this area needs to be mirrored,
            //which is the case if it overlaps with the border
            var minPoint = area.getMin(), maxPoint = area.getMax();
            if (minPoint.x < 0 || minPoint.y < 0 || maxPoint.x > this.gameAreaWidth || maxPoint.y > this.gameAreaHeight) {
                mirrored.push(area);
            }
            else
                areas.push(area);
        }
    };
    /**
     * change moving dir and create a curve if there has been set a valid next looking dir
     */
    Snake.prototype.checkForCurve = function () {
        //change moving dir if its a valid next looking dir for a snake
        //also consider preventing the snake not eating itself on turn
        if (this.currLookDir == this.nextLookDir || getOppositeDir(this.currLookDir) == this.nextLookDir)
            return;
        if (this.curves.length > 0) {
            var lastCurve = this.curves[this.curves.length - 1];
            var d = 0;
            switch (this.currLookDir) {
                case Direction.Down:
                case Direction.Up:
                    d = this.point.y - lastCurve.point.y;
                    break;
                case Direction.Left:
                case Direction.Right:
                    d = this.point.x - lastCurve.point.x;
            }
            d = Math.abs(d);
            //note: may be better to nxt dir reset it in some cases 
            if (d < this.size && getOppositeDir(lastCurve.fromDir) == this.nextLookDir)
                return;
        }
        var curve = new Curve(new Point(this.point.x, this.point.y), this.currLookDir, this.nextLookDir);
        curve.passedLength = this.size; //the turn was about that much
        this.curves.push(curve);
        this.currLookDir = this.nextLookDir;
    };
    /**
     * update velocities.
     * theres no acceleration and no changing velocity atm
     */
    Snake.prototype.updateVelocities = function () {
        
        let currentSpeed = Math.abs(this.dX)+Math.abs(this.dY);
        if(this.goalSpeed != currentSpeed){
            const accDir = this.goalSpeed > currentSpeed;
            if(accDir)currentSpeed+=this.acceleration;
            else currentSpeed-=this.acceleration;
            if(accDir && currentSpeed>this.goalSpeed || !accDir && currentSpeed<this.goalSpeed){currentSpeed=this.goalSpeed;console.log("speed reached!");}
        }
        switch (this.currLookDir) {
            case Direction.Left:
                this.dX = -currentSpeed;
                this.dY = 0;
                break;
            case Direction.Right:
                this.dX = currentSpeed;
                this.dY = 0;
                break;
            case Direction.Up:
                this.dY = -currentSpeed;
                this.dX = 0;
                break;
            case Direction.Down:
                this.dY = currentSpeed;
                this.dX = 0;
        }
    };
    /**
     * update current length to increase snake length
     */
    Snake.prototype.updateLength = function () {
        var distance = Math.abs(this.dX) + Math.abs(this.dY);
        if (this.currLength < this.length)
            this.currLength += distance;
        if (this.currLength > this.length)
            this.currLength = this.length;
    };
    /**
     * update snake position, or, apply velocities
     * wrap the head around if clearly outside the screen
     */
    Snake.prototype.updatePosition = function () {
        var nextPosX = this.point.x + this.dX;
        var nextPosY = this.point.y + this.dY;
        // wrap right
        if (nextPosX >= this.gameAreaWidth)
            nextPosX = 1;
        // wrap left
        if (nextPosX + this.size <= 0)
            nextPosX = this.gameAreaWidth - this.size - 1;
        // wrap down
        if (nextPosY >= this.gameAreaHeight)
            nextPosY = 1;
        // wrap up
        if (nextPosY + this.size <= 0)
            nextPosY = this.gameAreaHeight - this.size - 1;
        // update
        this.point.x = nextPosX;
        this.point.y = nextPosY;
    };
    /**
     * updates the curves by adding the travelled snake head distance
     * to the curves local passed length.
     * removes a curve if whole snake length passed through curve.
     */
    Snake.prototype.updateCurves = function () {
        //estimate travelled distance:
        var distance = Math.abs(this.dX) + Math.abs(this.dY);
        //update curves:
        // remove curves when the snakes full length travelled through
        var delCurves = [];
        for (var _i = 0, _a = this.curves; _i < _a.length; _i++) {
            var curve = _a[_i];
            curve.passedLength += distance;
            if (curve.passedLength >= this.length)
                delCurves.push(curve);
        }
        for (var _b = 0, delCurves_1 = delCurves; _b < delCurves_1.length; _b++) {
            var curve = delCurves_1[_b];
            this.curves.splice(this.curves.indexOf(curve), 1);
        }
    };
    /**
     * updates hitboxes by recreating them using the curves, </br>
     * 1. create all parts of the snake non to be mirrored, collect to be mirrored </br>
     * 2. cut overlapping areas to its reflection side,
     * edges to opposite edges, sides to opposite sides </br>
     * updates snake head positions
     */
    Snake.prototype.createSnake = function () {
        // 1.)
        // mark areas as to be mirrored (overlapping areas), when:
        // - they are outside of the screen
        // - this area isnt part of a "wrapping" 
        var mirroredAreas = [];
        this.hitboxes = [];
        this.snakeHeads = [];
        // save to be mirrored snake head
        var mirroredSnakeArea = null; //default mech 
        //add head:
        // lazyly use the area creation function for static content  
        this.createArea(this.hitboxes, mirroredAreas, new Point(this.point.x, this.point.y - this.size), Direction.Down, this.point);
        // directly add current positon if the snake head doesnt need to be mirrored
        if (mirroredAreas.length < 1)
            this.snakeHeads.push(this.point);
        else
            mirroredSnakeArea = mirroredAreas[0];
        //add "remaining parts":
        var prevCurve = null;
        for (var idx = this.curves.length - 1; idx > -1; idx--) {
            var curve = this.curves[idx];
            if (idx == this.curves.length - 1)
                //head to first
                this.createArea(this.hitboxes, mirroredAreas, this.point, getOppositeDir(this.currLookDir), curve.point);
            else 
            // prev to next
            {
                var castedPrevCurve = prevCurve;
                this.createArea(this.hitboxes, mirroredAreas, castedPrevCurve.point, getOppositeDir(castedPrevCurve.fromDir), curve.point);
            }
            prevCurve = curve;
        }
        //(prev curve) or head to end, theres always a tail
        // assume (head to end) as default to reduce code
        var tailPoint = new Point(0, 0); //end point, to be calculated 
        var prevTailPoint = this.point; //previous point before tail
        var tailDir = getOppositeDir(this.currLookDir); //direction from prevTailPoint to tailPoint
        var remainingLength = this.currLength - this.size;
        if (prevCurve) 
        //prev to end
        {
            var castedPrevCurve = prevCurve;
            tailDir = getOppositeDir(castedPrevCurve.fromDir);
            prevTailPoint = castedPrevCurve.point;
            remainingLength = this.currLength - castedPrevCurve.passedLength;
        }
        //calc end point
        tailPoint.x = prevTailPoint.x;
        tailPoint.y = prevTailPoint.y;
        switch (tailDir) {
            case Direction.Left:
                tailPoint.x -= remainingLength;
                break;
            case Direction.Right:
                tailPoint.x += remainingLength;
                break;
            case Direction.Up:
                tailPoint.y -= remainingLength;
                break;
            case Direction.Down: tailPoint.y += remainingLength;
        }
        //create areas for the tail
        this.createArea(this.hitboxes, mirroredAreas, prevTailPoint, tailDir, tailPoint);
        // 2.)
        // cut out the overlaps of the to-be-mirrored areas and place them on the opposite side
        // includes adding the non mirrored part of the area to hitboxes
        // check if the snake head needs to be mirrored, in this case, there are multiple snake heads
        for (var _i = 0, mirroredAreas_1 = mirroredAreas; _i < mirroredAreas_1.length; _i++) {
            var area = mirroredAreas_1[_i];
            for (var i = 0; i < this.fields.length; i++) {
                var field = this.fields[i];
                var overlap = Rect.getOverlap(area, field);
                if (!overlap)
                    continue;
                var overlapRect = overlap;
                //mirror the area by moving the overlap 
                //using the mirrored offset of the side:
                var fieldOffset = this.fieldOffsets[i];
                var mirroredOffsetX = fieldOffset[0] * -1 * this.gameAreaWidth;
                var mirroredOffsetY = fieldOffset[1] * -1 * this.gameAreaHeight;
                overlapRect.transform({ x: mirroredOffsetX, y: mirroredOffsetY, rel: true });
                this.hitboxes.push(overlapRect);
                if (mirroredSnakeArea && area == mirroredSnakeArea) {
                    var snakeHead = new Point(area.getX() + mirroredOffsetX, area.getY() + mirroredOffsetY);
                    this.snakeHeads.push(snakeHead);
                }
            }
        }
    };
    /**
     * check if the snake collides with itself
     */
    Snake.prototype.checkCollisions = function () {
        var i = 0, j = 0;
        for (; i < this.hitboxes.length; i++) {
            for (j = i + 1; j < this.hitboxes.length; j++) {
                var hbI = this.hitboxes[i];
                var hbJ = this.hitboxes[j];
                if (hbI.collidesWithRect(hbJ))
                    this.alive = false;
            }
        }
    };
    /**
     * update routine, called once per frame
     */
    Snake.prototype.update = function () {
        //a dead snake doesnt do anything at all
        if (!this.alive)
            return;
        this.checkForCurve();
        this.updateVelocities();
        this.updateLength();
        this.updatePosition();
        this.updateCurves();
        this.createSnake();
        this.checkCollisions();
    };
    return Snake;
}());

// -- game
// contains game logic
// food ds
var Food = /** @class */ (function () {
    function Food(point, size) {
        this.point = point;
        this.size = size;
    }
    return Food;
}());
;
// struct like ds for getFreeGrounds
var SplitRect = /** @class */ (function () {
    function SplitRect() {
        this.splits = [];
    }
    return SplitRect;
}());
;
var GameState;
(function (GameState) {
    GameState[GameState["Init"] = 0] = "Init";
    GameState[GameState["Main"] = 1] = "Main";
    GameState[GameState["Game"] = 2] = "Game";
    GameState[GameState["Pause"] = 3] = "Pause";
    GameState[GameState["Over"] = 4] = "Over";
    GameState[GameState["Win"] = 5] = "Win";
})(GameState || (GameState = {}));
;
var Game = /** @class */ (function () {
    function Game(elemCanvas) {
        this.textC = "grey"; //text color
        this.scaleTextHeight = 1; //0..1
        // when snake reaches this volume, the game is considered as won
        this.winVolumePercent = 40;
        this.inGameTicks = 0; //drawn frames (non paused)
        // derivate current time in ms
        this.highscoreStorageKey = "highscore"; //key into localstorage for saving/loading the highscore from the browser
        this.highScore = 0; //highscore time, 0 = none
        //changing screens via setting nextGameState
        this.gameState = GameState.Init;
        this.nextGameState = GameState.Init;
        //rel size borders of food
        this.foodMinSize = 0.1;
        this.foodMaxSize = 0.2;
        this.viewcp = elemCanvas.getContext("2d");
        //this.viewcp.imageSmoothingEnabled = false; 
        this.gameAreaWidth = elemCanvas.width;
        this.gameAreaHeight = elemCanvas.height;
        this.volume = this.gameAreaWidth * this.gameAreaHeight;
        this.fps = 60;
        this.scoreH = Math.round(0.05 * this.gameAreaHeight);
        this.snake = new Snake(this.gameAreaWidth, this.gameAreaHeight);
        /*//there is the possibility to draw, rotate, and save images(toDataURL("image/png")) in the canvas
        // however, drawn images cannot be saved due to security issues
        // so, lets just use precalculated versions  
        this.snakeHeadImgs = [];
        var ctx = this;
        var prefix = "images/head_";
        var createImg = function (dir) {
            var img = new Image(ctx.snake.size, ctx.snake.size);
            img.src = prefix + dir + ".png";
            img.width = ctx.snake.size;
            img.height = ctx.snake.size;
            return img;
        };
        this.snakeHeadImgs[Direction.Up] = createImg("up");
        this.snakeHeadImgs[Direction.Down] = createImg("down");
        this.snakeHeadImgs[Direction.Left] = createImg("left");
        this.snakeHeadImgs[Direction.Right] = createImg("right");
        this.foodImgs = [];
        prefix = "images/food";
        this.foodImgs.push(createImg("1"));
        this.foodImgs.push(createImg("2"));
        this.foodImgs.push(createImg("3"));
        */
        //read saved stuff from browser storage
        // and yes i know, implementing a highscore with an integer is just silly, but i dont care about that rn
        if (localStorage.getItem(this.highscoreStorageKey))
            this.highScore = parseInt(localStorage.getItem(this.highscoreStorageKey));
        this.nextGameState = GameState.Main;
    }
    /**
     * get the difference time between frames in ms
     */
    Game.prototype.getDt = function () {
        return 1 / this.fps * 1000;
    };
    /**
    * change looking direction of the snake if one exists
    * @param {Direction} dir next looking direction
    */
    Game.prototype.changeLookDir = function (dir) {
        if (this.snake)
            this.snake.nextLookDir = dir;
    };
    /**
     * change current scene by button activation (as long as only one)
     * e.g. bind to a specific key e.g. enter
     */
    Game.prototype.changeScene = function () {
        switch (this.gameState) {
            case GameState.Main:
                this.nextGameState = GameState.Game;
                break;
            case GameState.Game:
                this.nextGameState = GameState.Pause;
                break;
            case GameState.Pause:
                this.nextGameState = GameState.Game;
                break;
            case GameState.Over:
                this.nextGameState = GameState.Game;
                break;
            case GameState.Win:
                this.nextGameState = GameState.Main;
        }
    };
    /**
     * calculate all areas of the gamefield which do not contain snake parts
     * @param {number} hbSizeOffset additional snake hitbox size, in negative direction
     * @returns list of rectangles
     */
    Game.prototype.getFreeGround = function (hbSizeOffset) {
        var res = [Rect.createRect1(new Point(0, 0), this.gameAreaWidth - hbSizeOffset, this.gameAreaHeight - hbSizeOffset)];
        var splits = 4;
        var splitPosFrom = new Array(splits);
        var splitPosTo = new Array(splits);
        for (var _i = 0, _a = this.snake.hitboxes; _i < _a.length; _i++) {
            var hb = _a[_i];
            //create hitbox with size offset
            var hbMin = hb.getMin(), hbMax = hb.getMax();
            var _hbMin = new Point(hbMin.x - hbSizeOffset, hbMin.y - hbSizeOffset);
            var _hb = Rect.createRect2(_hbMin, hbMax);
            var splitRects = [];
            for (var _b = 0, res_1 = res; _b < res_1.length; _b++) {
                var ground = res_1[_b];
                var overlap = Rect.getOverlap(ground, _hb);
                if (!overlap)
                    continue;
                var overlapRect = overlap;
                //create split rects
                var splitRect = new SplitRect();
                splitRects.push(splitRect);
                splitRect.rect = ground;
                var groundMin = ground.getMin(), groundMax = ground.getMax();
                var hbMin_1 = overlapRect.getMin(), hbMax_1 = overlapRect.getMax();
                // choosen a "vertical split"
                // create new grounds depending on overlapping case
                // rect at top spanning whole ground width
                splitPosFrom[0] = new Point(groundMin.x, groundMin.y);
                splitPosTo[0] = new Point(groundMax.x, hbMin_1.y);
                // rect at bottom spanning ground width
                splitPosFrom[1] = new Point(groundMin.x, hbMax_1.y);
                splitPosTo[1] = new Point(groundMax.x, groundMax.y);
                // rect left to hb
                splitPosFrom[2] = new Point(groundMin.x, hbMin_1.y);
                splitPosTo[2] = new Point(hbMin_1.x, hbMax_1.y);
                // rect right to hb
                splitPosFrom[3] = new Point(hbMax_1.x, hbMin_1.y);
                splitPosTo[3] = new Point(groundMax.x, hbMax_1.y);
                for (var sIdx = 0; sIdx < splits; sIdx++) {
                    var _from = splitPosFrom[sIdx], _to = splitPosTo[sIdx];
                    if (_to.x > _from.x && _to.y > _from.y)
                        splitRect.splits.push(Rect.createRect2(_from, _to));
                }
            }
            //apply splits to current grounds
            for (var _c = 0, splitRects_1 = splitRects; _c < splitRects_1.length; _c++) {
                var splitRect = splitRects_1[_c];
                res.splice(res.indexOf(splitRect.rect), 1);
                for (var _d = 0, _e = splitRect.splits; _d < _e.length; _d++) {
                    var newGround = _e[_d];
                    res.push(newGround);
                }
            }
        }
        return res;
    };
    /**
     * creates food at a position in the gamearea such that it wont collide with the snake
     */
    Game.prototype.placeFood = function () {
        //calc food size
        var minFoodSize = Math.max(Math.round(this.foodMinSize * this.gameAreaHeight), 3); //at least 3 px 
        var maxFoodSize = Math.min(Math.round(this.foodMaxSize * this.gameAreaHeight), this.snake.size * 2); //at most 3 times the size of the snake head 
        var foodSize = getRandR(minFoodSize, maxFoodSize);
        //get all rects which contain positions where food can be placed on
        var grounds = this.getFreeGround(foodSize);
        console.log("groundslength: " + grounds.length);
        //in order to have an equal distribution, use the areas of the places
        //calc area, or more like "pixel amount" per ground
        var areas = grounds.map(function (rect) {
            return Math.round(rect.getW()) * Math.round(rect.getH());
        });
        //calc areasum
        var areaSum = areas.reduce(function (sum, area) {
            return sum + area;
        });
        //get random pixel between first and last pixel 
        var pos = getRandR(0, areaSum - 1);
        //const pos = areaSum-1;
        //find point of corresp. pixel
        //TODO: this mapping does not include every pixel, but that also depends on grounds
        var foundPoint = new Point(0, 0);
        var currSum = 0;
        for (var areaIdx = 0; areaIdx < areas.length; areaIdx++) {
            var area = areas[areaIdx];
            if (pos < currSum + area) {
                var ground = grounds[areaIdx];
                var groundMin = ground.getMin();
                var relSum = pos - currSum;
                //horizontal mapping
                var gWidth = Math.round(ground.getW());
                foundPoint.x = Math.round(groundMin.x + relSum % gWidth);
                foundPoint.y = Math.round(groundMin.y) + Math.round(relSum / gWidth);
                break;
            }
            currSum += area;
        }
        //create the food-thing:
        var food = new Food(foundPoint, foodSize);
        this.foods.push(food);
    };
    /**
     * updates food
     * checks if snake has eaten food
     * places new food,
     */
    Game.prototype.updateFood = function () {
        var delFoods = [];
        for (var _i = 0, _a = this.foods; _i < _a.length; _i++) {
            var food = _a[_i];
            //check coll
            var isColl = false;
            for (var _b = 0, _c = this.snake.snakeHeads; _b < _c.length; _b++) {
                var snakeHeadPos = _c[_b];
                if (boxCollision(food.point, food.size, food.size, snakeHeadPos, this.snake.size, this.snake.size)) {
                    isColl = true;
                    break;
                }
            }
            if (!isColl)
                continue;
            delFoods.push(food);
            //eat it:
            this.snake.eat(food.size);
        }
        //spawn new food
        if (delFoods.length > 0)
            this.placeFood();
        for (var _d = 0, delFoods_1 = delFoods; _d < delFoods_1.length; _d++) {
            var delFood = delFoods_1[_d];
            this.foods.splice(this.foods.indexOf(delFood), 1);
        }
    };
    /**
     * converts ticks to ms, returns string containing the passed ms or seconds
     * @param ticks
     * @returns seconds
     */
    Game.prototype.getMsString = function (ticks) {
        var ms = Math.round(ticks * this.getDt());
        var ms100 = Math.round(ms * 0.01);
        if (ms < 1000)
            return 0 + "." + ms100 + " s";
        else {
            var str = ms100 + "";
            return str.substring(0, str.length - 1) + "." + str[str.length - 1] + " s";
        }
    };
    /**
     * get the volume of the snake in percent
     * @returns percent integer 0..100
     */
    Game.prototype.getVolumePercent = function () {
        return Math.ceil(this.snake.volume / this.volume * 100);
    };
    Game.prototype.setScene = function () {
        var ctx = this;
        //function for drawing centered text to screen
        var fillCenteredText = function (text, textColor, textSize, yOffsetRel) {
            ctx.viewcp.fillStyle = textColor;
            ctx.viewcp.font = Math.round(textSize * ctx.scaleTextHeight) + "px monospace";
            var w = ctx.viewcp.measureText(text).width;
            var p = Math.round(yOffsetRel * ctx.gameAreaHeight); //title padding
            ctx.viewcp.fillText(text, (ctx.gameAreaWidth - w) * 0.5, p + textSize);
        };
        switch (this.nextGameState) {
            case GameState.Main:
                this.viewcp.clearRect(0, 0, this.gameAreaWidth, this.gameAreaHeight);
                fillCenteredText("Schnake", "black", this.scoreH * 3, 0.1);
                fillCenteredText("goal: fill out " + this.winVolumePercent + "% of the screen", this.textC, this.scoreH, 0.4);
                fillCenteredText("press enter to start/pause", this.textC, this.scoreH, 0.5);
                fillCenteredText("control the snake with arrows, accelerate holding shift", this.textC, this.scoreH, 0.6);
                if (this.highScore > 0)
                    fillCenteredText("highscore: " + this.getMsString(this.highScore), "black", this.scoreH, 0.7);
                break;
            case GameState.Game:
                //this.viewcp.font = "12px Verdana";
                //heuristic for text height metrics:
                var th = Math.round(this.scoreH * this.scaleTextHeight);
                this.viewcp.font = th + "px monospace";
                //dont create new snake if just returning from pause screen
                if (this.gameState == GameState.Pause)
                    break;
                //reset ticks
                this.inGameTicks = 0;
                //create a new snake
                this.snake = new Snake(this.gameAreaWidth, this.gameAreaHeight);
                //update snake once in order to get hitboxes
                this.snake.update();
                //place first food
                this.foods = [];
                this.placeFood();
                break;
            case GameState.Over:
                fillCenteredText("Game over", "red", this.scoreH * 3, 0.1);
                fillCenteredText("the snake filled out " + Math.ceil(this.snake.volume / this.volume * 100) + "% of the game area!", this.textC, this.scoreH, 0.5);
                fillCenteredText("the snake survived " + this.getMsString(this.inGameTicks) + "!", this.textC, this.scoreH, 0.6);
                fillCenteredText("press enter to restart", this.textC, this.scoreH, 0.7);
                break;
            case GameState.Pause:
                fillCenteredText("Pause", this.textC, this.scoreH * 3, 0.1);
                fillCenteredText("press enter to resume", this.textC, this.scoreH, 0.5);
                break;
            case GameState.Win:
                fillCenteredText("Victory", "black", this.scoreH * 3, 0.1);
                fillCenteredText("the snake filled " + this.winVolumePercent + "% of the screen, she is full now!", this.textC, this.scoreH, 0.3);
                fillCenteredText("the snake took " + this.getMsString(this.inGameTicks), this.textC, this.scoreH, 0.45);
                fillCenteredText("press enter to get to the main menu", this.textC, this.scoreH, 0.7);
                if ((this.highScore > 0 && this.inGameTicks < this.highScore) || this.highScore == 0) {
                    fillCenteredText("got a new highscore!", "red", this.scoreH, 0.8);
                    this.highScore = this.inGameTicks;
                    localStorage.setItem(this.highscoreStorageKey, this.highScore + "");
                }
                else {
                    fillCenteredText("current highscore: " + this.getMsString(this.highScore), this.textC, this.scoreH, 0.8);
                }
        }
    };
    Game.prototype.updateScene = function () {
        //only check for game since only update needed there 
        if (this.gameState != GameState.Game)
            return;
        this.inGameTicks++;
        this.snake.update();
        if (this.getVolumePercent() >= this.winVolumePercent)
            this.nextGameState = GameState.Win;
        if (!this.snake.alive)
            this.nextGameState = GameState.Over;
        this.updateFood();
    };
    /**
     * update routine, called once per frame
     */
    Game.prototype.update = function () {
        //screen change init call
        if (this.nextGameState != this.gameState) {
            this.setScene();
            this.gameState = this.nextGameState;
        }
        //update routine in spec game state
        this.updateScene();
        //render routine in spec game state
        this.renderScene();
    };
    /**
     * snake go fast or slow
     */
    Game.prototype.accelerate = function (doAccelerate) {
        if(doAccelerate){
            this.snake.goalSpeed=this.snake.fastSpeed;    
        }else{
            this.snake.goalSpeed=this.snake.normalSpeed;
        } 
    }

    /**
     * draw stuff on the screen, called once per frame
     */
    Game.prototype.renderScene = function () {
        //to be lazy, i just assume nothing needs to be redrawn in other states than the game
        if (this.gameState != GameState.Game)
            return;
        //clear screen
        this.viewcp.clearRect(0, 0, this.gameAreaWidth, this.gameAreaHeight);
        //draw the snakewinVolumePercent
        // body
        // draw hitboxes "overfitting" for gapless rendering
        this.viewcp.fillStyle = "#044600";
        for (var _i = 0, _a = this.snake.hitboxes; _i < _a.length; _i++) {
            var hb = _a[_i];
            this.viewcp.fillRect(hb.getX() - 1, hb.getY() - 1, hb.getW() + 2, hb.getH() + 2);
        }
        // head
        //var snakeHeadImg = this.snakeHeadImgs[this.snake.currLookDir];
        for (var _b = 0, _c = this.snake.snakeHeads; _b < _c.length; _b++) {
            var snakeHead = _c[_b];
            //this.viewcp.drawImage(snakeHeadImg, snakeHead.x, snakeHead.y, this.snake.size, this.snake.size);
            this.viewcp.fillStyle="#067b00";
            this.viewcp.fillRect(snakeHead.x,snakeHead.y,this.snake.size,this.snake.size);
            const m=Math.round(0.05*this.snake.size); //margin within head to eyes/mouth
            const s=Math.round(0.2*this.snake.size); //size of mouth
            const e=Math.round(0.3*this.snake.size); //size of eyes
            const cm="#5e2618",ce="#aed500"; //color mouth/eyes
            switch(this.snake.currLookDir){
                case Direction.Down:
                    this.viewcp.fillStyle=ce;
                    this.viewcp.fillRect(snakeHead.x+m,snakeHead.y+m,e,e);
                    this.viewcp.fillRect(snakeHead.x+this.snake.size-m-e,snakeHead.y+m,e,e);
                    this.viewcp.fillStyle=cm;
                    this.viewcp.fillRect(snakeHead.x+m,snakeHead.y+this.snake.size-m-s,this.snake.size-2*m,s);
                    this.viewcp.fillRect(snakeHead.x+m,snakeHead.y+this.snake.size-m-2*s,s,s);
                    this.viewcp.fillRect(snakeHead.x+this.snake.size-m-s,snakeHead.y+this.snake.size-m-2*s,s,s);
                break;
                case Direction.Up: 
                    this.viewcp.fillStyle=ce;
                    this.viewcp.fillRect(snakeHead.x+m,snakeHead.y+this.snake.size-m-e,e,e);
                    this.viewcp.fillRect(snakeHead.x+this.snake.size-m-e,snakeHead.y+this.snake.size-m-e,e,e);
                    this.viewcp.fillStyle=cm;
                    this.viewcp.fillRect(snakeHead.x+m,snakeHead.y+m,this.snake.size-2*m,s);
                    this.viewcp.fillRect(snakeHead.x+m,snakeHead.y+m+s,s,s);
                    this.viewcp.fillRect(snakeHead.x+this.snake.size-m-s,snakeHead.y+m+s,s,s);
                break;
                case Direction.Left:
                    this.viewcp.fillStyle=ce;
                    this.viewcp.fillRect(snakeHead.x+this.snake.size-m-e,snakeHead.y+m,e,e);
                    this.viewcp.fillRect(snakeHead.x+this.snake.size-m-e,snakeHead.y+this.snake.size-m-e,e,e);
                    this.viewcp.fillStyle=cm;
                    this.viewcp.fillRect(snakeHead.x+m,snakeHead.y+m,s,this.snake.size-2*m);
                    this.viewcp.fillRect(snakeHead.x+m+s,snakeHead.y+m,s,s);
                    this.viewcp.fillRect(snakeHead.x+m+s,snakeHead.y+this.snake.size-m-s,s,s);
                break;
                case Direction.Right:
                    this.viewcp.fillStyle=ce;
                    this.viewcp.fillRect(snakeHead.x+m,snakeHead.y+m,e,e);
                    this.viewcp.fillRect(snakeHead.x+m,snakeHead.y+this.snake.size-m-e,e,e);
                    this.viewcp.fillStyle=cm;
                    this.viewcp.fillRect(snakeHead.x+this.snake.size-m-s,snakeHead.y+m,s,this.snake.size-2*m);
                    this.viewcp.fillRect(snakeHead.x+this.snake.size-m-2*s,snakeHead.y+m,s,s);
                    this.viewcp.fillRect(snakeHead.x+this.snake.size-m-2*s,snakeHead.y+this.snake.size-m-s,s,s);    
                break;
            }
        }
        // draw random food images
        for (var _d = 0, _e = this.foods; _d < _e.length; _d++) {
            var food = _e[_d];
            //this.viewcp.drawImage(this.foodImgs[food.img], food.point.x, food.point.y, food.size, food.size);
            //draw an simpl. apple
            const a = Math.round(0.15*food.size); //body margin
            const b = Math.round(0.25*food.size); //body height
            const c = Math.round(0.1*food.size);//stick thickness
            const d = Math.round(0.15*food.size);//stick height
            const e = Math.round(0.05*food.size);//leave height
            const f = Math.round(0.27*food.size);//leave width
            const g = Math.round(0.15*food.size);//leave thickness
            const m = Math.round(0.5*food.size); //middle
            
            //body
            this.viewcp.fillStyle="#9b0000";
            this.viewcp.fillRect(food.point.x+a,food.point.y+b,food.size-2*a,food.size-b);
            this.viewcp.fillRect(food.point.x+a,food.point.y+b,food.size-2*a,food.size-b);
            //stick
            this.viewcp.fillStyle="#4b2200";
            this.viewcp.fillRect(food.point.x+m-c*0.5,food.point.y+d,c,b-d);
            //leave
            this.viewcp.fillStyle="#004b0c";
            this.viewcp.fillRect(food.point.x+m,food.point.y+e,f,g);
        }
        // score
        // display the volume of the size in percentage of the whole screen
        // dont do this every frame, only calc percentage
        var percent = this.getVolumePercent();
        var p = 5;
        this.viewcp.fillStyle = this.textC;
        this.viewcp.fillText("" + percent + "%", p, p + this.scoreH);
        // display the time
        var time = this.getMsString(this.inGameTicks);
        var w = this.viewcp.measureText(time).width;
        this.viewcp.fillText(time, this.gameAreaWidth - w - p, p + this.scoreH);
    };
    return Game;
}());

// -- init
// contains objects and functions for running the game
//element refs
var elemCanvas = document.getElementById('view');
//scale the canvas to fill 80% of the screen regarding height
elemCanvas.height = Math.round(window.innerHeight * 0.8);
elemCanvas.width = window.innerWidth - Math.round(0.2 * window.innerHeight);
var game = new Game(elemCanvas);
function init() {
    addEventListener("keydown", function (e) {
        switch (e.key) {
            case "Left":
            case "ArrowLeft":
                game.changeLookDir(Direction.Left);
                break;
            case "Right":
            case "ArrowRight":
                game.changeLookDir(Direction.Right);
                break;
            case "Up":
            case "ArrowUp":
                game.changeLookDir(Direction.Up);
                break;
            case "Down":
            case "ArrowDown":
                game.changeLookDir(Direction.Down);
                break;
            case "Shift":
                game.accelerate(true);
                break;    
            case "Enter":
                game.changeScene();
        }
    }, false);
    addEventListener("keyup", function (e) {
        if(e.key == "Shift")game.accelerate(false);
    }, false);
    setInterval(function () { game.update(); }, game.getDt());
}
